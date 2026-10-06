import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { captureAppPreviews } from "./capture-previews.mjs";

export async function checkTemplateOrder(browser, { db, secret, origin, capture = false }) {
  const { encode } = await import("next-auth/jwt");
  const prefix = `order-browser-${randomUUID()}`;
  let userId, context, page;
  try {
    const user = await db.user.create({ data: { googleSubject: prefix, email: "order@example.invalid", name: "Pengguna Uji", paydayDay: 25, onboardingSeenAt: new Date() } });
    userId = user.id;
    const templates = [];
    for (const [sortOrder, [name, plannedAmount]] of [["Sarapan", 15000], ["Makan siang", 25000], ["Transportasi", 10000]].entries()) {
      templates.push(await db.planTemplate.create({ data: { userId, name, plannedAmount, activeDaysMask: 127, sortOrder } }));
    }
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
    const date = new Date(`${today}T00:00:00Z`);
    const cycle = await db.cycle.create({ data: { userId, requestKey: randomUUID(), startsOn: date, endsOn: new Date(date.getTime() + 14 * 86400000), depositAmount: 1000000, paydaySnapshot: 25 } });
    await db.dailyTarget.createMany({ data: Array.from({ length: 14 }, (_, day) => templates.map((template) => ({
      cycleId: cycle.id, templateId: template.id, targetOn: new Date(date.getTime() + day * 86400000),
      name: template.name, plannedAmount: template.plannedAmount, sortOrder: template.sortOrder,
      ...(day === 0 && template.name === "Sarapan" ? { paidAt: new Date(), actualAmount: 15000 } : {}),
    }))).flat() });
    const snapshot = await db.dailyTarget.findMany({ where: { cycleId: cycle.id }, orderBy: { sortOrder: "asc" } });
    const storedNames = async () => (await db.planTemplate.findMany({ where: { userId, archivedAt: null }, orderBy: { sortOrder: "asc" } })).map((item) => item.name);
    context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: capture ? 2 : 1, reducedMotion: "reduce", hasTouch: true });
    const token = await encode({ secret, salt: "authjs.session-token", token: { sub: userId, userId, name: user.name, email: user.email }, maxAge: 3600 });
    await context.addCookies([{ name: "authjs.session-token", value: token, url: origin, httpOnly: true, sameSite: "Lax" }]);
    const early = await context.newPage();
    let release;
    const scriptsReady = new Promise((resolve) => { release = resolve; });
    try {
      await early.route("**/_next/static/**/*.js", async (route) => {
        await scriptsReady;
        await route.continue();
      });
      await early.goto(`${origin}/profil/template`, { waitUntil: "commit" });
      const form = early.locator("#tambah-pengeluaran");
      const amount = form.getByLabel("Anggaran per hari (Rp)");
      await amount.waitFor();
      assert.equal(await amount.isDisabled(), true);
      assert.equal(await form.getByRole("button", { name: "Tambah pengeluaran rutin", exact: true }).isDisabled(), true);
      release();
      await amount.fill("12345");
      await form.locator('input[name="plannedAmount"][value="12345"]').waitFor({ state: "attached" });
      assert.equal(await amount.inputValue(), "12.345");
    } finally {
      release();
      await early.close();
    }
    page = await context.newPage();
    page.setDefaultTimeout(20000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`${origin}/profil/template`);
    const list = page.getByRole("list", { name: "Urutan pengeluaran rutin" });
    await list.waitFor();
    const add = page.locator("#tambah-pengeluaran");
    assert.equal(await page.getByLabel("Urutan tampil", { exact: true }).count(), 0);
    assert.equal(await add.getByRole("group", { name: "Pilih hari pengeluaran" }).count(), 1);
    assert.match(await add.innerText(), /Anggaran dihitung sekali untuk setiap hari yang dipilih/);
    if (capture) await captureAppPreviews(page, origin);
    await page.getByRole("button", { name: "Naikkan: Transportasi", exact: true }).focus();
    await page.keyboard.press("Enter");
    const success = page.getByRole("status").filter({ hasText: "Urutan pengeluaran tersimpan" });
    await success.waitFor();
    assert.deepEqual(await storedNames(), ["Sarapan", "Transportasi", "Makan siang"]);
    await page.reload();
    await list.getByText("Sarapan", { exact: true }).waitFor();
    assert.deepEqual(await list.locator(":scope > li > div p:first-child").allTextContents(), ["Sarapan", "Transportasi", "Makan siang"]);
    await page.getByRole("button", { name: "Geser urutan: Transportasi", exact: true }).scrollIntoViewIfNeeded();
    const handle = await page.getByRole("button", { name: "Geser urutan: Transportasi", exact: true }).boundingBox();
    const first = await list.locator(":scope > li").first().boundingBox();
    const x = handle.x + handle.width / 2, y = handle.y + handle.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, first.y + first.height / 3, { steps: 24 });
    await page.mouse.up();
    await success.waitFor();
    assert.deepEqual(await storedNames(), ["Transportasi", "Sarapan", "Makan siang"]);
    await page.reload();
    await list.getByText("Makan siang", { exact: true }).waitFor();
    const touchHandle = await page.getByRole("button", { name: "Geser urutan: Makan siang", exact: true }).boundingBox();
    const target = await list.locator(":scope > li").first().boundingBox();
    const session = await context.newCDPSession(page);
    const touchX = touchHandle.x + touchHandle.width / 2, touchY = touchHandle.y + touchHandle.height / 2;
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: touchX, y: touchY }] });
    for (let step = 1; step <= 16; step++) {
      await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: touchX, y: touchY + (target.y + 15 - touchY) * step / 16 }] });
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await success.waitFor();
    assert.deepEqual(await storedNames(), ["Makan siang", "Transportasi", "Sarapan"]);
    await session.detach();
    await page.route("**/*", async (route) => {
      if (route.request().method() === "POST" && route.request().headers()["next-action"]) await route.abort();
      else await route.continue();
    });
    await page.getByRole("button", { name: "Naikkan: Sarapan", exact: true }).click();
    await page.getByRole("alert").filter({ hasText: "Urutan belum tersimpan" }).waitFor();
    assert.deepEqual(await list.locator(":scope > li > div p:first-child").allTextContents(), ["Makan siang", "Transportasi", "Sarapan"]);
    await page.unroute("**/*");
    const breakfast = list.locator(":scope > li").filter({ has: page.getByText("Sarapan", { exact: true }) });
    await breakfast.locator("summary").click();
    await breakfast.getByLabel("Anggaran per hari (Rp)").fill("17000");
    await breakfast.getByRole("button", { name: "Simpan perubahan", exact: true }).click();
    await breakfast.getByRole("status").filter({ hasText: "Pengeluaran rutin tersimpan" }).waitFor();
    assert.deepEqual(await storedNames(), ["Makan siang", "Transportasi", "Sarapan"]);
    await add.getByLabel("Nama pengeluaran").fill("Makan sore");
    await add.getByLabel("Anggaran per hari (Rp)").fill("20000");
    await add.getByRole("button", { name: "Tambah pengeluaran rutin", exact: true }).click();
    await list.getByText("Makan sore", { exact: true }).waitFor();
    assert.deepEqual(await storedNames(), ["Makan siang", "Transportasi", "Sarapan", "Makan sore"]);
    assert.deepEqual(await db.dailyTarget.findMany({ where: { cycleId: cycle.id }, orderBy: { sortOrder: "asc" } }), snapshot);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
    assert.deepEqual(errors, []);
  } catch (error) {
    if (page) console.error("Pengurutan:", page.url(), (await page.locator("body").innerText()).slice(-2500));
    throw error;
  } finally {
    await context?.close();
    if (userId) {
      await db.dailyTarget.deleteMany({ where: { cycle: { userId } } });
      await db.cycle.deleteMany({ where: { userId } });
      await db.planTemplate.deleteMany({ where: { userId } });
      await db.user.deleteMany({ where: { googleSubject: prefix } });
    }
  }
}
