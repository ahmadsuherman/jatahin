import assert from "node:assert/strict";
import { expectDisabled, checkRoutineValidity, checkExpenseValidity } from "./form-validity-browser.mjs";
import { checkPublicSeo } from "./seo-browser.mjs";
import { checkNotifications } from "./notifications-browser.mjs";
import { checkLiquidNavigation } from "./navigation-browser.mjs";
import { checkTemplateOrder } from "./templates-browser.mjs";
import { PrismaClient } from "@prisma/client";
import { randomUUID, randomBytes, generateKeyPairSync, createECDH } from "node:crypto";
import { spawn } from "node:child_process";
import * as fs from "node:fs";
import {
  checkFeedback,
  checkFeedbackUnavailable,
} from "./feedback-browser.mjs";
import { checkKikiTutorial, checkEmptyCycleSetup } from "./onboarding-browser.mjs";
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl || new URL(databaseUrl).pathname !== "/jatahku_test")
  throw new Error("Gunakan database terpisah bernama jatahku_test.");
const port = Number(process.env.BROWSER_TEST_PORT ?? "3101");
if (!Number.isInteger(port) || port < 1024 || port > 65534)
  throw new Error("Port pengujian tidak valid.");
const origin = `http://127.0.0.1:${port}`;
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE_PATH ?? "playwright"
);
const db = new PrismaClient({ datasourceUrl: databaseUrl });
const secret = randomBytes(48).toString("hex");
const vapid = createECDH("prime256v1"); vapid.generateKeys();
const cronSecret = randomBytes(32).toString("hex");
let browser, server, userId, activePage;
let serverLog = "";
const feedbackCalls = { attempts: 0, authRequests: 0, rows: [] };
async function checkMobileLayout(page) {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    });
    const dimensions = await page.evaluate(() => {
      const frame = document
        .querySelector(".app-frame")
        .getBoundingClientRect();
      const nav = document
        .querySelector('nav[aria-label="Navigasi utama"]')
        ?.getBoundingClientRect();
      return {
        frameWidth: frame.width,
        frameLeft: frame.left,
        navWidth: nav?.width,
        navLeft: nav?.left,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    assert.equal(
      dimensions.frameWidth,
      Math.min(width, 420),
      `${page.url()} lebar ${width}`,
    );
    assert.equal(dimensions.frameLeft, (width - Math.min(width, 420)) / 2);
    assert.equal(dimensions.overflow, false, `${page.url()} overflow ${width}`);
    if (dimensions.navWidth) {
      assert.equal(dimensions.navWidth, dimensions.frameWidth);
      assert.equal(dimensions.navLeft, dimensions.frameLeft);
    }
  }
}
(async () => {
  const { encode } = await import("next-auth/jwt");
  const user = await db.user.create({
    data: {
      googleSubject: `browser-test-${randomUUID()}`,
      email: "browser@example.invalid",
      name: "Pengguna Uji",
    },
  });
  userId = user.id;
  server = spawn(
    process.execPath,
    [
      "--import",
      "./tests/fixtures/google-sheets-mock.mjs",
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
        AUTH_SECRET: secret,
        AUTH_GOOGLE_ID: "browser-test-only",
        AUTH_GOOGLE_SECRET: "browser-test-only",
        AUTH_URL: origin,
        SITE_URL: "https://jatahin.example",
        VAPID_PUBLIC_KEY: vapid.getPublicKey().toString("base64url"),
        VAPID_PRIVATE_KEY: vapid.getPrivateKey().toString("base64url"),
        VAPID_SUBJECT: "https://jatahin.example",
        CRON_SECRET: cronSecret,
        GOOGLE_FEEDBACK_SPREADSHEET_ID: "browser-feedback-sheet",
        GOOGLE_FEEDBACK_SHEET_NAME: "Masukan Kiki's",
        GOOGLE_SERVICE_ACCOUNT_EMAIL:
          "feedback@browser-test.iam.gserviceaccount.com",
        GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: generateKeyPairSync("rsa", {
          modulusLength: 2048,
          privateKeyEncoding: { type: "pkcs8", format: "pem" },
          publicKeyEncoding: { type: "spki", format: "pem" },
        }).privateKey,
      },
      stdio: ["ignore", "pipe", "pipe", "ipc"],
    },
  );
  server.on("message", (message) => {
    if (message.type === "feedback-auth") feedbackCalls.authRequests += 1;
    if (message.type === "feedback-attempt") feedbackCalls.attempts += 1;
    if (message.type === "feedback-row") feedbackCalls.rows.push(message.row);
  });
  server.stdout.on("data", (d) => (serverLog += d));
  server.stderr.on("data", (d) => (serverLog += d));
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(`${origin}/masuk`)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE_PATH,
    headless: true,
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  const publicPage = await context.newPage();
  activePage = publicPage;
  await publicPage.goto(`${origin}/`);
  assert.equal(
    new URL(await publicPage.locator('link[rel="canonical"]').getAttribute("href")).href,
    "https://jatahin.example/",
  );
  assert.equal(
    await publicPage.locator('meta[name="robots"]').getAttribute("content"),
    "index, follow",
  );
  assert.equal(
    await publicPage
      .locator('meta[property="og:locale"]')
      .getAttribute("content"),
    "id_ID",
  );
  assert.match(await publicPage.title(), /budget harian/i);
  assert.match(await publicPage.title(), /Jatahin/);
  assert.equal(await publicPage.getByText(/Jatahku/).count(), 0);
  await checkPublicSeo(publicPage, { origin, checkMobileLayout });
  for (const [selector, mime] of [
    ['link[rel="icon"]', /image\/svg\+xml/],
    ['link[rel="apple-touch-icon"]', /image\/png/],
  ]) {
    const href = await publicPage
      .locator(selector)
      .first()
      .getAttribute("href");
    const response = await fetch(new URL(href, origin));
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), mime);
  }
  const imagePath = await publicPage
    .locator('meta[property="og:image"]')
    .first()
    .getAttribute("content");
  assert.ok(imagePath);
  const imageResponse = await fetch(
    new URL(imagePath).pathname.startsWith("/")
      ? `${origin}${new URL(imagePath).pathname}`
      : imagePath,
  );
  assert.equal(imageResponse.status, 200);
  assert.match(imageResponse.headers.get("content-type"), /image\/png/);
  fs.mkdirSync("artifacts/phase-1", { recursive: true });
  fs.writeFileSync(
    "artifacts/phase-1/opengraph.png",
    Buffer.from(await imageResponse.arrayBuffer()),
  );
  const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]), [
    "https://jatahin.example/",
    "https://jatahin.example/tentang",
    "https://jatahin.example/cara-pakai",
    "https://jatahin.example/kebijakan-privasi",
    "https://jatahin.example/changelog",
    "https://jatahin.example/traktir-kopi",
  ]);
  assert.match(
    await (await fetch(`${origin}/robots.txt`)).text(),
    /Sitemap: https:\/\/jatahin.example\/sitemap.xml/,
  );
  await publicPage.setViewportSize({ width: 390, height: 844 });
  await publicPage.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
  });
  assert.equal(
    await publicPage.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
  );
  fs.mkdirSync("artifacts/phase-1", { recursive: true });
  await publicPage.screenshot({
    path: "artifacts/phase-1/halaman-utama-mobile.png",
    fullPage: true,
  });
  await publicPage.goto(`${origin}/masuk`);
  assert.match(
    await publicPage.locator('meta[name="robots"]').getAttribute("content"),
    /noindex/,
  );
  await checkMobileLayout(publicPage);
  await publicPage.evaluate(() => {
    localStorage.removeItem("jatahin-theme");
    localStorage.setItem("jatahku-theme", "dark");
  });
  await publicPage.reload();
  assert.equal(
    await publicPage.evaluate(() =>
      document.documentElement.classList.contains("dark"),
    ),
    true,
  );
  assert.equal(
    await publicPage.evaluate(() => localStorage.getItem("jatahin-theme")),
    "dark",
  );
  await publicPage.getByRole("button", { name: "Gunakan tema terang" }).click();
  await publicPage.screenshot({
    path: "artifacts/phase-1/jatahin-masuk-desktop.png",
    fullPage: true,
  });
  await publicPage.close();
  const token = await encode({
    secret,
    salt: "authjs.session-token",
    token: {
      sub: user.id,
      userId: user.id,
      name: user.name,
      email: user.email,
    },
    maxAge: 3600,
  });
  await context.addCookies([
    {
      name: "authjs.session-token",
      value: token,
      url: origin,
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  activePage = page;
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const signedInHome = await page.goto(`${origin}/`);
  assert.equal(signedInHome.status(), 200);
  assert.equal(await page.getByRole("dialog").count(), 0);
  assert.equal(await page.getByRole("navigation", { name: "Navigasi utama" }).count(), 0);
  assert.equal(await page.getByText(user.email, { exact: true }).count(), 0);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: userId } })).onboardingSeenAt, null);
  await page.goto(`${origin}/masuk`);
  await page.waitForURL(`${origin}/beranda`);
  await checkKikiTutorial(page, db, userId);
  await checkEmptyCycleSetup(browser, { db, secret, origin });
  await checkTemplateOrder(browser, { db, secret, origin, capture: process.env.BROWSER_CAPTURE_PREVIEWS === "1" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${origin}/beranda`);
  await page
    .getByRole("heading", { name: "Mulai dari tanggal gajian." })
    .waitFor();
  assert.match(
    await page.locator('meta[name="robots"]').getAttribute("content"),
    /noindex/,
  );
  await checkLiquidNavigation(page, { origin });
  await page.goto(`${origin}/profil`);
  await page.getByLabel("Biasanya gajian tanggal berapa?").waitFor();
  const expectedVersion = JSON.parse(fs.readFileSync("src/generated/releases.json", "utf8")).version;
  const versionLink = page.getByRole("link", { name: expectedVersion ? new RegExp(`Jatahin ${expectedVersion.replaceAll(".", "\\.")}`) : /Jatahin · Versi pengembangan/ });
  assert.equal(await versionLink.getAttribute("href"), "/changelog");
  await versionLink.click();
  await page.waitForURL(`${origin}/changelog`);
  await page.getByRole("heading", { name: "Pembaruan Jatahin", exact: true }).waitFor();
  await page.goto(`${origin}/profil`);
  await page.getByLabel("Biasanya gajian tanggal berapa?").waitFor();
  await checkMobileLayout(page);
  const paydaySave = page.getByRole("button", { name: "Simpan tanggal gajian" });
  await expectDisabled(paydaySave, true);
  await page.getByLabel("Biasanya gajian tanggal berapa?").fill("32");
  await expectDisabled(paydaySave, true);
  await page.getByLabel("Biasanya gajian tanggal berapa?").fill("1");
  await expectDisabled(paydaySave, false);
  await page.getByLabel("Biasanya gajian tanggal berapa?").fill("");
  await expectDisabled(paydaySave, true);
  await page.getByLabel("Biasanya gajian tanggal berapa?").fill("25");
  await page.getByRole("button", { name: "Simpan tanggal gajian" }).click();
  await page.waitForURL(`${origin}/beranda`);
  await page.getByRole("link", { name: "Mulai periode jatah", exact: true }).waitFor();
  await page.goto(`${origin}/profil`);
  await page.getByLabel("Biasanya gajian tanggal berapa?").fill("26");
  await page.getByRole("button", { name: "Simpan tanggal gajian" }).click();
  await page
    .getByRole("status")
    .filter({ hasText: "Tanggal gajian tersimpan" })
    .waitFor();
  assert.equal(new URL(page.url()).pathname, "/profil");
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: userId } })).paydayDay, 26);
  await checkFeedback(page, feedbackCalls);
  await checkNotifications(page, context, browser, { db, userId, origin, publicKey: vapid.getPublicKey().toString("base64url"), cronSecret });
  await checkFeedbackUnavailable(context, {
    databaseUrl,
    secret,
    port: port + 1,
  });
  await page.goto(`${origin}/profil/template`);
  await page.getByLabel("Nama pengeluaran").waitFor();
  await checkMobileLayout(page);
  await checkRoutineValidity(page.locator("#tambah-pengeluaran"));
  await page.getByLabel("Nama pengeluaran").fill("Sarapan");
  await page.getByLabel("Anggaran per hari (Rp)").fill("15000");
  assert.equal(
    await page.getByLabel("Anggaran per hari (Rp)").inputValue(),
    "15.000",
  );
  await page.getByRole("button", { name: "Tambah pengeluaran rutin" }).click();
  await page.getByRole("list", { name: "Urutan pengeluaran rutin" }).getByText("Sarapan", { exact: true }).waitFor();
  await expectDisabled(page.getByRole("button", { name: "Tambah pengeluaran rutin", exact: true }), true);
  await page.goto(`${origin}/cycle/baru`);
  const deposit = page.getByLabel("Saldo awal untuk periode jatah ini");
  await deposit.waitFor();
  await checkMobileLayout(page);
  await deposit.pressSequentially("5000000");
  assert.equal(await deposit.inputValue(), "5.000.000");
  assert.equal(
    await page.locator('input[name="depositAmount"]').inputValue(),
    "5000000",
  );
  await deposit.evaluate((element) => element.setSelectionRange(2, 2));
  await deposit.press("9");
  assert.equal(await deposit.inputValue(), "59.000.000");
  assert.equal(await deposit.evaluate((element) => element.selectionStart), 2);
  await deposit.fill("15.000");
  await deposit.evaluate((element) => element.setSelectionRange(3, 3));
  await deposit.press("Backspace");
  assert.equal(await deposit.inputValue(), "1.000");
  await deposit.fill("5.000.000");
  await deposit.evaluate((element) => element.setSelectionRange(1, 1));
  await deposit.press("Delete");
  assert.equal(await deposit.inputValue(), "500.000");
  await deposit.fill("5.000.000");
  await deposit.evaluate((element) => element.setSelectionRange(2, 5));
  await deposit.press("9");
  assert.equal(await deposit.inputValue(), "59.000");
  await deposit.fill("2147483648");
  assert.equal(
    await deposit.evaluate((element) => element.checkValidity()),
    false,
  );
  await deposit.fill("0");
  assert.equal(
    await deposit.evaluate((element) => element.checkValidity()),
    false,
  );
  await deposit.fill("1000000");
  await deposit.press("-");
  assert.equal(await deposit.inputValue(), "1.000.000");
  assert.equal(
    await deposit.evaluate((element) => element.checkValidity()),
    true,
  );
  const start = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
  await page.getByLabel("Tanggal mulai").fill(start);
  const confirmation = page.getByRole("checkbox", {
    name: "Saya sudah memeriksa data dan memahami ketentuan ini.",
    exact: true,
  });
  const beginCycle = page.getByRole("button", {
    name: "Saya setuju, mulai periode jatah",
    exact: true,
  });
  assert.equal(await confirmation.isChecked(), false);
  await expectDisabled(beginCycle, true);
  await confirmation.check();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "artifacts/phase-1/cycle-confirmation-mobile.png", fullPage: true });
  await confirmation.uncheck();
  await expectDisabled(beginCycle, true);
  const cycleForm = page.locator("form").filter({ has: confirmation });
  await cycleForm.evaluate((form) => {
    form.noValidate = true;
    form.requestSubmit();
  });
  await page.getByRole("alert").filter({ hasText: "Centang persetujuan" }).waitFor();
  assert.equal(await db.cycle.count({ where: { userId } }), 0);
  assert.equal(await deposit.inputValue(), "1.000.000");
  assert.equal(await page.getByLabel("Tanggal mulai").inputValue(), start);
  await expectDisabled(beginCycle, true);
  await cycleForm.evaluate((form) => { form.noValidate = false; });
  await confirmation.check();
  await expectDisabled(beginCycle, false);
  await deposit.fill("5000000");
  assert.equal(await confirmation.isChecked(), false);
  await expectDisabled(beginCycle, true);
  await confirmation.check();
  await deposit.focus();
  await deposit.evaluate((element) => element.setSelectionRange(1, 1));
  await deposit.press("Delete");
  assert.equal(await deposit.inputValue(), "500.000");
  assert.equal(await confirmation.isChecked(), false);
  await deposit.fill("15000");
  await confirmation.check();
  await deposit.focus();
  await deposit.evaluate((element) => element.setSelectionRange(3, 3));
  await deposit.press("Backspace");
  assert.equal(await deposit.inputValue(), "1.000");
  assert.equal(await confirmation.isChecked(), false);
  await deposit.fill("1000000");
  await confirmation.check();
  const end = page.getByLabel("Gajian berikutnya");
  const previousEnd = await end.inputValue();
  await deposit.fill("");
  await confirmation.check();
  await expectDisabled(beginCycle, true);
  await deposit.fill("1000000");
  await end.fill(start);
  await confirmation.check();
  await expectDisabled(beginCycle, true);
  await end.fill(new Date(new Date(`${start}T00:00:00Z`).getTime() + 63 * 86400000).toISOString().slice(0, 10));
  await confirmation.check();
  await expectDisabled(beginCycle, true);
  await end.fill("");
  await confirmation.check();
  await expectDisabled(beginCycle, true);
  await end.fill(previousEnd);
  await confirmation.check();
  await expectDisabled(beginCycle, false);
  await end.fill(new Date(new Date(`${previousEnd}T00:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10));
  assert.equal(await confirmation.isChecked(), false);
  await expectDisabled(beginCycle, true);
  await end.fill(previousEnd);
  await confirmation.check();
  const earlierStart = new Date(new Date(`${start}T00:00:00Z`).getTime() - 86400000).toISOString().slice(0, 10);
  await page.getByLabel("Tanggal mulai").fill(earlierStart);
  assert.equal(await confirmation.isChecked(), false);
  await expectDisabled(beginCycle, true);
  await page.getByLabel("Tanggal mulai").fill(start);
  await confirmation.check();
  await beginCycle.dblclick();
  await page.waitForURL(`${origin}/beranda`);
  await page.getByText("Rp 1.000.000", { exact: true }).first().waitFor();
  assert.equal(await db.cycle.count({ where: { userId } }), 1);
  await page.goto(`${origin}/hari-ini`);
  await page
    .getByRole("checkbox", { name: "Tandai dibayar: Sarapan" })
    .waitFor();
  await checkMobileLayout(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 400 });
  await page
    .getByRole("checkbox", { name: "Tandai dibayar: Sarapan" })
    .evaluate((element) => element.scrollIntoView({ block: "start" }));
  await page.getByRole("checkbox", { name: "Tandai dibayar: Sarapan" }).click();
  await page.locator('[data-kiki-state="eating"]').waitFor();
  await page.waitForFunction(() => {
    const spoon = document.querySelector(
      '[data-kiki-state="eating"] [data-kiki-spoon]',
    );
    return (
      spoon &&
      getComputedStyle(spoon).transform !== "none" &&
      getComputedStyle(spoon).transform !== "matrix(1, 0, 0, 1, 0, 0)"
    );
  });
  await page.locator("[data-kiki-floating]").waitFor();
  const normalMotion = await page
    .locator('[data-kiki-state="eating"] [data-kiki-spoon]')
    .evaluate(async (element) => {
      const before = getComputedStyle(element).transform;
      await new Promise((resolve) => setTimeout(resolve, 250));
      return { before, after: getComputedStyle(element).transform };
    });
  assert.notEqual(normalMotion.before, normalMotion.after);
  await page.screenshot({
    path: "artifacts/phase-1/kiki-eating.png",
    fullPage: true,
  });
  await page
    .getByRole("checkbox", { name: "Batalkan pembayaran: Sarapan" })
    .waitFor();
  await page.locator('[data-kiki-state="ready"]').waitFor();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByText("Ubah nominal aktual", { exact: true }).click();
  assert.equal(await page.getByLabel("Aktual (Rp)").inputValue(), "15.000");
  const actualSave = page.getByRole("button", { name: "Simpan", exact: true });
  await expectDisabled(actualSave, false);
  await page.getByLabel("Aktual (Rp)").fill("");
  await expectDisabled(actualSave, true);
  await page.getByLabel("Aktual (Rp)").fill("0");
  await expectDisabled(actualSave, false);
  await page.getByLabel("Aktual (Rp)").fill("2147483648");
  await expectDisabled(actualSave, true);
  await page.getByLabel("Aktual (Rp)").fill("17000");
  assert.equal(await page.getByLabel("Aktual (Rp)").inputValue(), "17.000");
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await page.getByText("Rp 17.000", { exact: true }).waitFor();
  await page.locator('[data-kiki-state="full"]').waitFor();
  await page.screenshot({
    path: "artifacts/phase-1/kiki-full.png",
    fullPage: true,
  });
  await page.goto(`${origin}/tambah`);
  await page.getByLabel("Untuk apa?").waitFor();
  await checkMobileLayout(page);
  await checkExpenseValidity(page);
  await page.getByLabel("Untuk apa?").fill("Transportasi");
  await page.getByLabel("Nominal (Rp)").fill("10000");
  assert.equal(await page.getByLabel("Nominal (Rp)").inputValue(), "10.000");
  await page
    .getByRole("button", { name: "Simpan pengeluaran", exact: true })
    .click();
  await page.getByRole("button", { name: "Catat pengeluaran lain" }).waitFor();
  assert.equal(await page.getByLabel("Nominal (Rp)").inputValue(), "");
  assert.equal(await page.locator('input[name="amount"]').inputValue(), "");
  await page.getByRole("button", { name: "Catat pengeluaran lain" }).click();
  await expectDisabled(page.getByRole("button", { name: "Simpan pengeluaran", exact: true }), true);
  await page.getByLabel("Untuk apa?").fill("Kopi");
  await page.getByLabel("Nominal (Rp)").fill("5000");
  await page
    .getByRole("button", { name: "Simpan pengeluaran", exact: true })
    .click();
  await page.getByRole("button", { name: "Catat pengeluaran lain" }).waitFor();
  const cycle = await db.cycle.findFirstOrThrow({ where: { userId } });
  if ((await db.extraExpense.count({ where: { cycleId: cycle.id } })) !== 2)
    throw new Error("Catat ulang tidak tersimpan");
  assert.equal(cycle.depositAmount, 1000000);
  const template = await db.planTemplate.findFirstOrThrow({
    where: { userId },
  });
  assert.equal(template.plannedAmount, 15000);
  const actual = await db.dailyTarget.findFirstOrThrow({
    where: { cycleId: cycle.id, paidAt: { not: null } },
  });
  assert.equal(actual.actualAmount, 17000);
  const transport = await db.extraExpense.findFirstOrThrow({
    where: { cycleId: cycle.id, name: "Transportasi" },
  });
  assert.equal(transport.amount, 10000);
  await page.goto(`${origin}/riwayat/${cycle.id}`);
  await page
    .getByRole("heading", { name: "Target harian", exact: true })
    .waitFor();
  await checkMobileLayout(page);
  const dates = await db.dailyTarget.findMany({
    where: { cycleId: cycle.id },
    orderBy: { targetOn: "asc" },
  });
  const formatDate = new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  });
  const summaries = await page
    .locator("section")
    .filter({
      has: page.getByRole("heading", { name: "Target harian", exact: true }),
    })
    .locator(":scope > div > details > summary")
    .allTextContents();
  assert.ok(summaries.length > 1);
  assert.equal(summaries.length, dates.length);
  summaries.forEach((summary, index) =>
    assert.ok(summary.startsWith(formatDate.format(dates[index].targetOn))),
  );
  await page.getByText("Transportasi", { exact: true }).click();
  const expense = page
    .locator("details")
    .filter({ has: page.getByText("Transportasi", { exact: true }) });
  assert.equal(await expense.getByLabel("Nominal (Rp)").inputValue(), "10.000");
  const editExpenseSave = expense.getByRole("button", { name: "Simpan perubahan", exact: true });
  await expectDisabled(editExpenseSave, false);
  await expense.getByLabel("Nominal (Rp)").fill("0");
  await expectDisabled(editExpenseSave, true);
  await expectDisabled(expense.getByRole("button", { name: "Hapus pengeluaran", exact: true }), false);
  await expense.getByLabel("Nominal (Rp)").fill("12000");
  assert.equal(await expense.getByLabel("Nominal (Rp)").inputValue(), "12.000");
  await expense
    .getByRole("button", { name: "Simpan perubahan", exact: true })
    .click();
  await expense.getByText("Rp 12.000", { exact: true }).waitFor();
  await expense
    .getByRole("button", { name: "Hapus pengeluaran", exact: true })
    .click();
  await page
    .getByText("Transportasi", { exact: true })
    .waitFor({ state: "hidden" });
  await page.goto(`${origin}/riwayat`);
  await page.getByRole("heading", { name: "Riwayat jatahmu." }).waitFor();
  await checkMobileLayout(page);
  await page.goto(`${origin}/beranda`);
  await page.getByRole("heading", { name: "Pengeluaran hari ini" }).waitFor();
  await checkMobileLayout(page);
  fs.mkdirSync("artifacts/phase-1", { recursive: true });
  await page.screenshot({
    path: "artifacts/phase-1/beranda-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "artifacts/phase-1/beranda-mobile.png",
    fullPage: true,
  });
  if (
    await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  )
    throw new Error("Overflow dashboard mobile");
  await page.getByRole("link", { name: "Hari Ini", exact: true }).click();
  await page.screenshot({
    path: "artifacts/phase-1/hari-ini-mobile.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Gunakan tema gelap" }).click();
  await page.screenshot({
    path: "artifacts/phase-1/hari-ini-dark.png",
    fullPage: true,
  });
  const logoColor = await page
    .getByRole("link", { name: "Jatahin, beranda" })
    .evaluate((element) => getComputedStyle(element).color);
  if (logoColor !== "rgb(237, 243, 236)")
    throw new Error("Kontras logo tema gelap tidak sesuai token.");
  await page
    .getByRole("checkbox", { name: "Batalkan pembayaran: Sarapan" })
    .click();
  await page
    .getByRole("checkbox", { name: "Tandai dibayar: Sarapan" })
    .waitFor();
  const target = await db.dailyTarget.findFirstOrThrow({
    where: { cycleId: cycle.id, paidAt: null },
  });
  if (target.actualAmount !== null)
    throw new Error("Pembatalan tidak mengosongkan aktual");
  await page.locator('[data-kiki-state="ready"]').waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("checkbox", { name: "Tandai dibayar: Sarapan" }).click();
  await page.locator('[data-kiki-state="eating"]').waitFor();
  const spoonMotion = await page
    .locator('[data-kiki-state="eating"] [data-kiki-spoon]')
    .evaluate(async (element) => {
      const before = getComputedStyle(element).transform;
      await new Promise((resolve) => setTimeout(resolve, 250));
      return { before, after: getComputedStyle(element).transform };
    });
  assert.equal(spoonMotion.before, spoonMotion.after);
  await page
    .getByRole("checkbox", { name: "Batalkan pembayaran: Sarapan" })
    .waitFor();
  await page.locator('[data-kiki-state="full"]').waitFor();
  await page
    .getByRole("checkbox", { name: "Batalkan pembayaran: Sarapan" })
    .click();
  await page
    .getByRole("checkbox", { name: "Tandai dibayar: Sarapan" })
    .waitFor();
  await page.locator('[data-kiki-state="ready"]').waitFor();
  const stale = await db.dailyTarget.findUniqueOrThrow({
    where: { id: actual.id },
  });
  await db.dailyTarget.update({
    where: { id: stale.id },
    data: { version: { increment: 1 } },
  });
  await page.getByRole("checkbox", { name: "Tandai dibayar: Sarapan" }).click();
  await page
    .getByRole("alert")
    .filter({ hasText: "Data berubah di tab lain" })
    .waitFor();
  assert.equal(await page.locator('[data-kiki-state="eating"]').count(), 0);
  assert.equal(
    (await db.dailyTarget.findUniqueOrThrow({ where: { id: stale.id } }))
      .paidAt,
    null,
  );
  await db.user.update({
    where: { id: userId },
    data: { name: "U".repeat(100) },
  });
  await db.planTemplate.update({
    where: { id: template.id },
    data: { name: "R".repeat(100) },
  });
  await db.extraExpense.updateMany({
    where: { cycleId: cycle.id, name: "Kopi" },
    data: { name: "X".repeat(100) },
  });
  for (const [path, heading] of [
    ["/beranda", "Pengeluaran hari ini"],
    ["/hari-ini", "Satu per satu, selesai."],
    ["/profil/template", "Pengeluaran rutin."],
    [`/riwayat/${cycle.id}`, "Target harian"],
  ]) {
    await page.goto(`${origin}${path}`);
    await page.getByRole("heading", { name: heading, exact: true }).waitFor();
    await checkMobileLayout(page);
  }
  console.log(
    JSON.stringify({
      rebrand: true,
      websiteIcons: true,
      mobileLayoutAllDevices: true,
      liquidGlassNavigation: true,
      navigationKeyboardAndReducedMotion: true,
      mobileLongNames: true,
      themeMigration: true,
      feedbackValidation: true,
      feedbackGoogleSheets: true,
      feedbackErrorPreservesDraft: true,
      feedbackDoubleClick: true,
      feedbackLiteralText: true,
      feedbackUnavailableState: true,
      kikiBiteAfterSuccess: true,
      kikiOverTarget: true,
      kikiReducedMotion: true,
      kikiNoBiteOnError: true,
      pushNotificationSettings: true,
      pushPermissionDenied: true,
      pushServerValidation: true,
      pushMultiDeviceAndLogout: true,
      cronAuthentication: true,
      pwaManifestAndWorker: true,
      noPrivateOfflineCache: true,
      seo: true,
      changelogAndProfileVersion: true,
      publicHomeWithoutLogin: true,
      publicGuideAndPrivacy: true,
      separatePublicAbout: true,
      mandatoryFormGating: true,
      websiteStructuredData: true,
      privateDashboardProtection: true,
      localSiteNoindex: true,
      formattedMoneyInput: true,
      moneyCaretAndDeletion: true,
      moneyResetAndLimits: true,
      integerStorage: true,
      dailyTargetsAscending: true,
      onboarding: true,
      kikiTutorialCompleteSkipReplay: true,
      onboardingAccountPersistence: true,
      onboardingKeyboardAndReducedMotion: true,
      emptyCycleSetup: true,
      firstPaydayRedirect: true,
      laterPaydayStaysInProfile: true,
      templateDragTouchAndKeyboard: true,
      templateOrderPersistsAndPreservesSnapshots: true,
      moneyFormWaitsForHydration: true,
      applyRoutinesIsolationAndValidation: true,
      applyRoutinesFromToday: true,
      noSetupPromptOnRestDays: true,
      template: true,
      cycle: true,
      cycleExplicitConfirmation: true,
      cycleConsentResetOnChanges: true,
      cycleConsentValidatedOnServer: true,
      checklist: true,
      actualEdit: true,
      extraCreateTwice: true,
      extraEdit: true,
      extraDelete: true,
      mobileOverflow: false,
      unpay: true,
      errors,
    }),
  );
  if (errors.length) throw new Error("Kesalahan browser");
})()
  .catch(async (e) => {
    console.error(e);
    if (activePage) {
      console.error("Current URL:", activePage.url());
      console.error(
        (await activePage.locator("body").innerText()).slice(-2500),
      );
      fs.mkdirSync("artifacts/phase-1", { recursive: true });
      await activePage.screenshot({
        path: "artifacts/phase-1/browser-failure.png",
        fullPage: true,
      });
    }
    console.error(serverLog.slice(-2500));
    process.exitCode = 1;
  })
  .finally(async () => {
    if (browser) await browser.close();
    if (server) server.kill("SIGTERM");
    if (userId) {
      await db.extraExpense.deleteMany({ where: { cycle: { userId } } });
      await db.dailyTarget.deleteMany({ where: { cycle: { userId } } });
      await db.cycle.deleteMany({ where: { userId } });
      await db.planTemplate.deleteMany({ where: { userId } });
      await db.user.delete({ where: { id: userId } });
    }
    await db.$disconnect();
  });
