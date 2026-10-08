import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";
import { encode } from "next-auth/jwt";
import { checkSupport } from "./support-browser.mjs";
import { checkBudgetFlow } from "./budget-flow-browser.mjs";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl || new URL(databaseUrl).pathname !== "/jatahku_test")
  throw new Error("Gunakan database terpisah bernama jatahku_test.");
const port = Number(process.env.HISTORY_TEST_PORT ?? 3106);
if (!Number.isInteger(port) || port < 1024 || port > 65534) throw new Error("Port pengujian tidak valid.");
const root = process.cwd();
const directory = mkdtempSync(join(tmpdir(), "jatahin-history-browser-"));
const origin = `http://127.0.0.1:${port}`;
const secret = randomBytes(48).toString("hex");
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE_PATH ?? "playwright");
const db = new PrismaClient({ datasourceUrl: databaseUrl });
const users = [];
let browser, server, page;
let log = "";
const env = {
  ...process.env, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1",
  DATABASE_URL: databaseUrl, SITE_URL: origin, AUTH_URL: origin, AUTH_SECRET: secret,
  AUTH_GOOGLE_ID: "history-test-only", AUTH_GOOGLE_SECRET: "history-test-only",
  GITHUB_REPOSITORY: "", GITHUB_TOKEN: "", APP_RELEASE_TAG: "", APP_RELEASE_COMMIT: "",
};
const money = (amount) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);

async function signIn(user) {
  const token = await encode({ secret, salt: "authjs.session-token", token: { sub: user.id, userId: user.id, name: user.name, email: user.email }, maxAge: 3600 });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await context.addCookies([{ name: "authjs.session-token", value: token, url: origin, httpOnly: true, sameSite: "Lax" }]);
  return context.newPage();
}

async function checkLayout() {
  await page.locator('[aria-label="Hasil laporan"]').waitFor();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Overflow pada ${width}`);
    assert.equal(await page.locator(".app-frame").evaluate((element) => element.getBoundingClientRect().width), Math.min(width, 420));
  }
}

function checkTotals(income, expenses, balance) {
  return Promise.all([
    ["Total uang masuk", income], ["Total uang keluar", expenses], ["Selisih uang masuk & keluar", balance],
  ].map(async ([label, amount]) => {
    const value = page.locator('[aria-label="Hasil laporan"] dl > div').filter({ has: page.getByText(label, { exact: true }) }).locator("dd");
    await value.waitFor();
    assert.equal(await value.textContent(), money(amount));
  }));
}

async function setTheme(dark) {
  const current = await page.evaluate(() => document.documentElement.classList.contains("dark"));
  if (current !== dark) {
    await page.getByRole("button", { name: dark ? "Gunakan tema gelap" : "Gunakan tema terang" }).click();
  }
  await page.getByRole("button", { name: dark ? "Gunakan tema terang" : "Gunakan tema gelap" }).waitFor();
  await page.waitForFunction((expected) => document.documentElement.classList.contains("dark") === expected, dark);
}

async function stopServer() {
  const running = server;
  if (!running) return;
  server = undefined;
  running.kill("SIGTERM");
  await new Promise((done) => {
    if (running.exitCode !== null) done();
    else { running.once("exit", done); setTimeout(done, 3000); }
  });
}

try {
  for (const name of ["src", "public", "scripts", "tests", "prisma", "prisma.config.ts", "package.json", "package-lock.json", "tsconfig.json", "next-env.d.ts", "next.config.ts", "tailwind.config.ts", "postcss.config.mjs", "eslint.config.mjs"]) {
    if (existsSync(join(root, name))) cpSync(join(root, name), join(directory, name), { recursive: true });
  }
  symlinkSync(join(root, "node_modules"), join(directory, "node_modules"), "dir");
  console.log("Menjalankan npm run build dalam folder pengujian terpisah.");
  const build = spawn("npm", ["run", "build"], { cwd: directory, env, stdio: ["ignore", "pipe", "pipe"] });
  for (const stream of [build.stdout, build.stderr]) stream.on("data", (data) => { log += data; });
  const buildCode = await new Promise((done, reject) => { build.once("error", reject); build.once("exit", done); });
  mkdirSync(join(root, "artifacts/history-report"), { recursive: true });
  rmSync(join(root, "artifacts/history-report/browser-verification.json"), { force: true });
  writeFileSync(join(root, "artifacts/history-report/build.log"), log);
  if (buildCode !== 0) throw new Error(`Build gagal: ${log.slice(-2500)}`);
  console.log("Build lolos; memeriksa laporan dalam browser.");
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], { cwd: directory, env, stdio: ["ignore", "pipe", "pipe"] });
  for (const stream of [server.stdout, server.stderr]) stream.on("data", (data) => { log += data; });
  let ready = false;
  for (let index = 0; index < 80; index++) {
    try { if ((await fetch(`${origin}/`)).ok) { ready = true; break; } } catch {}
    await new Promise((done) => setTimeout(done, 250));
  }
  if (!ready) throw new Error("Server uji tidak tersedia.");
  browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE_PATH, headless: true });
  const unauthorized = await fetch(`${origin}/riwayat`, { redirect: "manual" });
  assert.equal(unauthorized.status, 307);
  assert.equal(unauthorized.headers.get("location"), "/masuk");
  const makeUser = async (name) => {
    const user = await db.user.create({ data: { googleSubject: `history-browser-${randomUUID()}`, name, email: "history@example.invalid", onboardingSeenAt: new Date() } });
    users.push(user.id);
    return user;
  };
  const owner = await makeUser("Pengguna uji laporan"), other = await makeUser("Akun lain"), empty = await makeUser("Tanpa periode"), zero = await makeUser("Nominal nol");
  const makeCycle = (userId, startsOn, endsOn, depositAmount) => db.cycle.create({ data: { userId, startsOn: new Date(`${startsOn}T00:00:00Z`), endsOn: new Date(`${endsOn}T00:00:00Z`), depositAmount, paydaySnapshot: 1, requestKey: randomUUID() } });
  const first = await makeCycle(owner.id, "2026-08-01", "2026-09-01", 500000);
  const second = await makeCycle(owner.id, "2026-09-01", "2026-10-01", 300000);
  const foreign = await makeCycle(other.id, "2026-09-01", "2026-10-01", 1934567890);
  await makeCycle(zero.id, "2026-09-01", "2026-10-01", 1);
  const template = await db.planTemplate.create({ data: { userId: owner.id, name: "Sarapan", plannedAmount: 15000, activeDaysMask: 127 } });
  await db.dailyTarget.createMany({ data: [
    { cycleId: first.id, templateId: template.id, targetOn: new Date("2026-08-01T00:00:00Z"), name: "Sudah dibayar", plannedAmount: 15000, actualAmount: 18000, paidAt: new Date() },
    { cycleId: first.id, templateId: template.id, targetOn: new Date("2026-08-02T00:00:00Z"), name: "Belum dibayar", plannedAmount: 15000 },
  ] });
  await db.extraExpense.createMany({ data: [
    { cycleId: first.id, spentOn: new Date("2026-08-01T00:00:00Z"), name: "Transportasi", amount: 7000, requestKey: randomUUID() },
    { cycleId: second.id, spentOn: new Date("2026-09-01T00:00:00Z"), name: "Belanja", amount: 400000, requestKey: randomUUID() },
  ] });
  page = await signIn(owner);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${origin}/riwayat`);
  await page.getByRole("heading", { name: "Laporan uang masuk & keluar" }).waitFor();
  await checkTotals(800000, 425000, 375000);
  assert.equal(await page.locator("figure li").count(), 2);
  await checkLayout();
  const filter = page.getByRole("form", { name: "Filter laporan" });
  await filter.getByRole("radio", { name: "Pilih periode", exact: true }).check();
  const submit = filter.getByRole("button", { name: "Tampilkan laporan" });
  assert.equal(await submit.isDisabled(), true);
  await filter.getByRole("checkbox").nth(1).check();
  await submit.click();
  await page.waitForURL((url) => url.searchParams.get("period") === first.id);
  await checkTotals(500000, 25000, 475000);
  assert.equal(await page.locator("figure li").count(), 1);
  assert.equal(await filter.getByRole("checkbox").nth(1).isChecked(), true);
  await filter.getByRole("checkbox").nth(0).focus();
  await page.keyboard.press("Space");
  await submit.click();
  await page.waitForURL((url) => url.searchParams.getAll("period").length === 2);
  await checkTotals(800000, 425000, 375000);
  await page.reload();
  await filter.getByRole("checkbox").first().waitFor();
  assert.equal(await filter.getByRole("checkbox", { checked: true }).count(), 2);
  await filter.getByRole("checkbox").nth(1).uncheck();
  await submit.click();
  await page.waitForURL((url) => url.searchParams.get("period") === second.id && url.searchParams.getAll("period").length === 1);
  await checkTotals(300000, 400000, -100000);
  await checkLayout();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[aria-label="Hasil laporan"]').waitFor();
  await page.screenshot({ path: join(root, "artifacts/history-report/selected-light.png"), fullPage: true });
  await setTheme(true);
  await page.screenshot({ path: join(root, "artifacts/history-report/selected-dark.png"), fullPage: true });
  await setTheme(false);
  await filter.getByRole("radio", { name: "Semua periode" }).check();
  await submit.click();
  await page.waitForURL((url) => url.searchParams.get("view") === "all" && !url.searchParams.has("period"));
  await checkTotals(800000, 425000, 375000);
  await checkLayout();
  await page.setViewportSize({ width: 320, height: 844 });
  await page.screenshot({ path: join(root, "artifacts/history-report/all-320.png"), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: join(root, "artifacts/history-report/all-light.png"), fullPage: true });
  await setTheme(true);
  await page.screenshot({ path: join(root, "artifacts/history-report/all-dark.png"), fullPage: true });
  await setTheme(false);
  for (const query of [`view=selected&period=${foreign.id}`, `view=selected&period=${first.id}&period=${foreign.id}`, `view=selected&period=${first.id}&period=${first.id}`, "view=selected", "view=other"]) {
    await page.goto(`${origin}/riwayat?${query}`);
    await page.getByRole("alert").filter({ hasText: "Pilihan periode tidak tersedia" }).waitFor();
    assert.equal(await page.locator('[aria-label="Hasil laporan"]').count(), 0);
    assert.equal((await page.content()).includes("1934567890"), false);
  }
  const zeroPage = await signIn(zero);
  await zeroPage.goto(`${origin}/riwayat`);
  await zeroPage.locator("figure li").waitFor();
  assert.equal(await zeroPage.locator("figure li").count(), 1);
  assert.doesNotMatch(await zeroPage.locator("figure").innerHTML(), /NaN|Infinity/);
  const emptyPage = await signIn(empty);
  await emptyPage.goto(`${origin}/riwayat`);
  await emptyPage.getByRole("link", { name: "Buat periode jatah", exact: true }).waitFor();
  assert.equal(await emptyPage.getByRole("link", { name: "Buat periode jatah", exact: true }).count(), 1);
  assert.equal(await emptyPage.locator('[aria-label="Hasil laporan"]').count(), 0);
  await db.extraExpense.updateMany({ where: { cycleId: first.id }, data: { amount: 10000 } });
  await page.goto(`${origin}/riwayat`);
  await checkTotals(800000, 428000, 372000);
  await page.goto(`${origin}/profil`);
  const logout = page.getByRole("button", { name: "Keluar dari akun", exact: true });
  for (const color of ["166 50 41", "255 155 143"]) {
    await page.waitForFunction((expected) => {
      const button = [...document.querySelectorAll("button")].find((element) => element.textContent.trim() === "Keluar dari akun");
      return button && getComputedStyle(button).color === expected;
    }, `rgb(${color.replaceAll(" ", ", ")})`);
    const style = await logout.evaluate((element) => ({ color: getComputedStyle(element).color, border: getComputedStyle(element).borderTopColor }));
    assert.equal(style.color, `rgb(${color.replaceAll(" ", ", ")})`);
    assert.equal(style.border, `rgba(${color.replaceAll(" ", ", ")}, 0.6)`);
    if (color === "166 50 41") await setTheme(true);
  }
  await page.goto(`${origin}/tentang`);
  const footer = page.locator("footer");
  assert.equal(await footer.getByRole("link").first().textContent(), "Homepage");
  assert.equal(await footer.getByRole("link", { name: "Homepage", exact: true }).getAttribute("href"), "/");
  await footer.getByRole("link", { name: "Homepage", exact: true }).click();
  await page.waitForURL(`${origin}/`);
  await checkBudgetFlow(browser, { db, origin, signIn, users, root });
  await checkSupport(page, { browser, origin, root });
  if (process.env.FULL_APP_BROWSER_CHECK === "1") {
    await browser.close();
    browser = undefined;
    page = undefined;
    await stopServer();
    console.log("Memeriksa panduan awal, form, SEO, notifikasi, dan capture aplikasi.");
    const full = spawn(process.execPath, ["tests/browser-check.mjs"], { cwd: directory, env, stdio: ["ignore", "pipe", "pipe"] });
    let fullLog = "";
    for (const stream of [full.stdout, full.stderr]) stream.on("data", (data) => { fullLog += data; });
    const fullCode = await new Promise((done, reject) => { full.once("error", reject); full.once("exit", done); });
    writeFileSync(join(root, "artifacts/budget-flow/full-app-browser.log"), fullLog);
    if (existsSync(join(directory, "artifacts"))) cpSync(join(directory, "artifacts"), join(root, "artifacts"), { recursive: true });
    if (fullCode !== 0) throw new Error(`Pemeriksaan aplikasi gagal: ${fullLog.slice(-2500)}`);
    console.log(fullLog.trim());
  }
  assert.deepEqual(errors, []);
  const checks = { build: true, actualExpensesOnly: true, singleAndCombinedAndAllFilters: true, filterPersists: true, invalidAndForeignPeriodRejected: true, emptyAndZeroStates: true, freshExpenses: true, mobileWidths: [320, 390, 768, 1440], lightAndDark: true, keyboard: true, homepageFooter: true, redLogout: true, errors };
  writeFileSync(join(root, "artifacts/history-report/browser-verification.json"), `${JSON.stringify(checks, null, 2)}\n`);
  console.log(JSON.stringify(checks));
} catch (error) {
  if (page) await page.screenshot({ path: join(root, "artifacts/history-report/failure.png"), fullPage: true }).catch(() => {});
  console.error(log.slice(-2000));
  console.error(error instanceof Error ? error.message : "Pengujian browser gagal.");
  if (error instanceof Error) console.error(error.stack?.split("\n").filter((line) => line.trim().startsWith("at ")).slice(0, 5).join("\n"));
  process.exitCode = 1;
} finally {
  await browser?.close();
  await stopServer();
  if (users.length) {
    await db.extraExpense.deleteMany({ where: { cycle: { userId: { in: users } } } });
    await db.dailyTarget.deleteMany({ where: { cycle: { userId: { in: users } } } });
    await db.cycle.deleteMany({ where: { userId: { in: users } } });
    await db.planTemplate.deleteMany({ where: { userId: { in: users } } });
    await db.user.deleteMany({ where: { id: { in: users } } });
  }
  await db.$disconnect();
  rmSync(directory, { recursive: true, force: true });
}
