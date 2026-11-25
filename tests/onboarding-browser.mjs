import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import * as fs from "node:fs";

const TOUR_STEPS = 8;

export async function checkKikiTutorial(page, db, userId) {
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.id), "tutorial-title");
  assert.equal(await page.evaluate(() => document.body.style.overflow), "hidden");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [[320, 640], [390, 844], [1440, 1000]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    });
    const dimensions = await dialog.evaluate((element) => ({
      width: element.getBoundingClientRect().width,
      height: element.getBoundingClientRect().height,
      left: element.getBoundingClientRect().left,
      overflow: document.documentElement.scrollWidth > innerWidth,
    }));
    assert.ok(dimensions.width <= Math.min(380, width - 32));
    assert.ok(dimensions.height <= height - 32 + 1, JSON.stringify({ width, height, dimensions }));
    assert.equal(dimensions.left, (width - dimensions.width) / 2);
    assert.equal(dimensions.overflow, false);
  }
  for (let index = 0; index < 5; index++) {
    await page.keyboard.press("Tab");
    assert.equal(await dialog.evaluate((element) => element.contains(document.activeElement)), true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  fs.mkdirSync("artifacts/onboarding", { recursive: true });
  await page.screenshot({ path: "artifacts/onboarding/tutorial-mobile.png" });
  await dialog.getByRole("button", { name: "Selanjutnya" }).click();
  await dialog.getByText(`Langkah 2 dari ${TOUR_STEPS}`, { exact: true }).waitFor();
  // Langkah ke-2 menyorot elemen di Beranda, bukan kartu di tengah.
  await page.locator("[data-tour-spotlight]").waitFor();
  await dialog.getByRole("button", { name: "Kembali" }).click();
  await dialog.getByText(`Langkah 1 dari ${TOUR_STEPS}`, { exact: true }).waitFor();
  for (let index = 0; index < TOUR_STEPS - 1; index++) {
    await dialog.getByRole("button", { name: "Selanjutnya" }).click();
    await page.screenshot({ path: `artifacts/onboarding/tour-step-${index + 2}.png` });
  }
  await dialog.getByRole("button", { name: "Selesai" }).click();
  await dialog.waitFor({ state: "hidden" });
  const seen = (await db.user.findUniqueOrThrow({ where: { id: userId } })).onboardingSeenAt;
  assert.ok(seen);
  await page.reload();
  assert.equal(await dialog.count(), 0);
  await page.goto(new URL("/profil", page.url()).href);
  const trigger = page.getByRole("button", { name: /Panduan Kiki/ });
  await trigger.click();
  await dialog.getByText(`Langkah 1 dari ${TOUR_STEPS}`, { exact: true }).waitFor();
  // Tur selalu berjalan di Beranda agar elemen yang disorot tersedia.
  await page.waitForURL(/\/beranda$/);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: userId } })).onboardingSeenAt.getTime(), seen.getTime());
}

export async function checkEmptyCycleSetup(browser, { db, secret, origin }) {
  const { encode } = await import("next-auth/jwt");
  const prefix = `onboarding-browser-${randomUUID()}`;
  const userIds = [];
  let context;
  try {
    const user = await db.user.create({ data: { googleSubject: `${prefix}-owner`, email: "setup@example.invalid", name: "Pengguna Baru", paydayDay: 25 } });
    userIds.push(user.id);
    const other = await db.user.create({ data: { googleSubject: `${prefix}-other`, email: "other@example.invalid", paydayDay: 25 } });
    userIds.push(other.id);
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
    const offset = (days) => new Date(new Date(`${today}T00:00:00Z`).getTime() + days * 86400000);
    const cycle = await db.cycle.create({ data: { userId: user.id, requestKey: randomUUID(), startsOn: offset(-2), endsOn: offset(3), depositAmount: 1000000, paydaySnapshot: 25 } });
    const otherCycle = await db.cycle.create({ data: { userId: other.id, requestKey: randomUUID(), startsOn: offset(-2), endsOn: offset(3), depositAmount: 1000000, paydaySnapshot: 25 } });
    await db.extraExpense.create({ data: { cycleId: cycle.id, requestKey: randomUUID(), spentOn: offset(-1), name: "Transportasi", amount: 10000 } });
    context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    const token = await encode({ secret, salt: "authjs.session-token", token: { sub: user.id, userId: user.id, email: user.email }, maxAge: 3600 });
    await context.addCookies([{ name: "authjs.session-token", value: token, url: origin, httpOnly: true, sameSite: "Lax" }]);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`${origin}/beranda`);
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    await page.route("**/*", async (route) => {
      if (route.request().method() === "POST" && route.request().headers()["next-action"]) await route.abort();
      else await route.continue();
    });
    await dialog.getByRole("button", { name: "Lewati" }).click();
    await dialog.getByRole("alert").waitFor();
    assert.equal((await db.user.findUniqueOrThrow({ where: { id: user.id } })).onboardingSeenAt, null);
    await page.unroute("**/*");
    await dialog.getByRole("button", { name: "Lewati" }).click();
    await dialog.waitFor({ state: "hidden" });
    assert.ok((await db.user.findUniqueOrThrow({ where: { id: user.id } })).onboardingSeenAt);
    assert.equal((await db.user.findUniqueOrThrow({ where: { id: other.id } })).onboardingSeenAt, null);
    await page.reload();
    assert.equal(await dialog.count(), 0);
    await page.getByRole("heading", { name: "Jatah awal sudah dicatat. Yuk, isi rencananya." }).waitFor();
    await page.screenshot({ path: "artifacts/onboarding/cycle-kosong-mobile.png", fullPage: true });
    const secondPage = await context.newPage();
    await secondPage.goto(`${origin}/beranda`);
    assert.equal(await secondPage.getByRole("dialog").count(), 0);
    await secondPage.close();
    await page.getByRole("link", { name: "Tambah pengeluaran rutin", exact: true }).first().click();
    const addForm = page.locator("#tambah-pengeluaran");
    for (const [name, amount] of [["Sarapan", "15000"], ["Makan siang", "25000"]]) {
      await addForm.getByLabel("Nama pengeluaran").fill(name);
      await addForm.getByLabel("Anggaran per hari (Rp)").fill(amount);
      await addForm.getByRole("button", { name: "Tambah pengeluaran rutin" }).click();
      await page.getByRole("list", { name: "Urutan pengeluaran rutin" }).getByText(name, { exact: true }).waitFor();
    }
    await page.getByText("2 pengeluaran rutin · 10 target · Rp 200.000", { exact: true }).waitFor();
    assert.equal(await db.dailyTarget.count({ where: { cycleId: cycle.id } }), 0);
    await page.screenshot({ path: "artifacts/onboarding/rutinitas-siap-mobile.png", fullPage: true });
    const applyForm = page.locator("form").filter({ has: page.getByRole("button", { name: "Terapkan ke periode jatah ini" }) });
    await applyForm.locator('input[name="cycleId"]').evaluate((element, value) => { element.value = value; }, otherCycle.id);
    await applyForm.getByRole("button", { name: "Terapkan ke periode jatah ini" }).click();
    await applyForm.getByRole("alert").filter({ hasText: "tidak ditemukan" }).waitFor();
    assert.equal(await db.dailyTarget.count({ where: { cycleId: otherCycle.id } }), 0);
    await applyForm.locator('input[name="cycleId"]').evaluate((element, value) => { element.value = value; }, cycle.id);
    await applyForm.evaluate((element, value) => {
      const input = document.createElement("input"); input.type = "hidden"; input.name = "userId"; input.value = value; element.append(input);
    }, other.id);
    await applyForm.getByRole("button", { name: "Terapkan ke periode jatah ini" }).click();
    await applyForm.getByRole("alert").filter({ hasText: "userId" }).waitFor();
    assert.equal(await db.dailyTarget.count({ where: { cycleId: cycle.id } }), 0);
    await applyForm.locator('input[name="userId"]').evaluate((element) => element.remove());
    await page.goto(`${origin}/beranda`);
    await page.getByRole("heading", { name: "Pengeluaran rutin siap. Yuk, jadikan target." }).waitFor();
    await page.goto(`${origin}/profil/template`);
    await applyForm.getByRole("button", { name: "Terapkan ke periode jatah ini" }).dblclick();
    await page.waitForURL(`${origin}/beranda`);
    await page.getByRole("checkbox", { name: "Tandai dibayar: Sarapan" }).waitFor();
    assert.equal(await page.getByRole("button", { name: "Terapkan ke periode jatah ini" }).count(), 0);
    assert.equal(await page.getByRole("link", { name: "Kelola pengeluaran rutin", exact: true }).count(), 1);
    const targets = await db.dailyTarget.findMany({ where: { cycleId: cycle.id } });
    assert.equal(targets.length, 10);
    assert.equal(targets.every((target) => target.targetOn >= offset(-2) && target.targetOn < offset(3)), true);
    assert.ok(targets.every((target) => target.paidAt === null && target.actualAmount === null));
    assert.equal(await db.extraExpense.count({ where: { cycleId: cycle.id } }), 1);
    await page.getByRole("checkbox", { name: "Tandai dibayar: Sarapan" }).click();
    await page.getByRole("checkbox", { name: "Batalkan pembayaran: Sarapan" }).waitFor();
    await page.screenshot({ path: "artifacts/onboarding/beranda-siap-mobile.png", fullPage: true });
    await db.dailyTarget.deleteMany({ where: { cycleId: cycle.id, targetOn: offset(0) } });
    await db.user.update({ where: { id: user.id }, data: { onboardingSeenAt: null } });
    await page.reload();
    assert.equal(await page.getByRole("dialog").count(), 0);
    assert.equal(await page.getByRole("heading", { name: /Jatah awal sudah dicatat|Pengeluaran rutin siap/ }).count(), 0);
    await page.getByText(/Tidak ada pengeluaran rutin yang dijadwalkan hari ini/).waitFor();
    assert.deepEqual(errors, []);
  } catch (error) {
    const page = context?.pages().at(-1);
    if (page) {
      console.error("Onboarding test URL:", page.url());
      console.error((await page.locator("body").innerText()).slice(-3000));
      await page.screenshot({ path: "artifacts/onboarding/browser-failure.png", fullPage: true });
    }
    throw error;
  } finally {
    if (context) await context.close();
    await db.extraExpense.deleteMany({ where: { cycle: { userId: { in: userIds } } } });
    await db.dailyTarget.deleteMany({ where: { cycle: { userId: { in: userIds } } } });
    await db.cycle.deleteMany({ where: { userId: { in: userIds } } });
    await db.planTemplate.deleteMany({ where: { userId: { in: userIds } } });
    await db.user.deleteMany({ where: { googleSubject: { startsWith: prefix } } });
  }
}
