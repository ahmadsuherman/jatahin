import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = process.cwd();
const directory = mkdtempSync(join(tmpdir(), "jatahin-changelog-browser-"));
const port = Number(process.env.CHANGELOG_TEST_PORT ?? 3105);
if (!Number.isInteger(port) || port < 1024 || port > 65534) throw new Error("Port pengujian tidak valid.");
const origin = `http://127.0.0.1:${port}`;
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE_PATH ?? "playwright");
let browser, server;
let log = "";
const env = {
  ...process.env, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1", SITE_URL: "https://jatahin.example",
  AUTH_URL: origin, GITHUB_REPOSITORY: "test-owner/jatahin", GITHUB_TOKEN: "test-only-github-secret",
  APP_RELEASE_TAG: "v1.0.0", APP_RELEASE_COMMIT: "a".repeat(40),
};

function run(command, args) {
  return new Promise((resolveRun, reject) => {
    const child = spawn(command, args, { cwd: directory, env, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (data) => { output += data; });
    child.stderr.on("data", (data) => { output += data; });
    child.on("error", reject);
    child.on("exit", (code) => code === 0 ? resolveRun(output) : reject(new Error(`Proses pengujian gagal: ${output.slice(-3000)}`)));
  });
}

try {
  for (const name of ["src", "public", "scripts", "prisma", "prisma.config.ts", "tests/fixtures/github-releases-mock.mjs", "releases", "package.json", "package-lock.json", "tsconfig.json", "next-env.d.ts", "next.config.ts", "tailwind.config.ts", "postcss.config.mjs", "eslint.config.mjs"]) {
    if (existsSync(join(root, name))) cpSync(join(root, name), join(directory, name), { recursive: true });
  }
  symlinkSync(join(root, "node_modules"), join(directory, "node_modules"), "dir");
  console.log("Menyiapkan snapshot rilis melalui API GitHub fixture dan memverifikasi source arsip.");
  await run(process.execPath, ["--experimental-strip-types", "--import", "./tests/fixtures/github-releases-mock.mjs", "scripts/prepare-release.mjs"]);
  console.log("Membangun aplikasi pengujian terpisah.");
  await run(process.execPath, ["node_modules/next/dist/bin/next", "build"]);
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], { cwd: directory, env, stdio: ["ignore", "pipe", "pipe"] });
  server.stdout.on("data", (data) => { log += data; }); server.stderr.on("data", (data) => { log += data; });
  for (let index = 0; index < 80; index++) {
    try { if ((await fetch(`${origin}/changelog`)).ok) break; } catch {}
    await new Promise((resolveWait) => setTimeout(resolveWait, 250));
  }
  browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE_PATH, headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  assert.equal((await page.goto(`${origin}/changelog`)).status(), 200);
  assert.equal(await page.getByRole("heading", { name: "Pembaruan Jatahin", exact: true }).count(), 1);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://jatahin.example/changelog");
  assert.match(await page.title(), /Pembaruan Jatahin/);
  assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "index, follow");
  assert.deepEqual(await page.locator('section[aria-label="Riwayat pembaruan"] article > div > span:first-child').allTextContents(), ["v1.0.0", "v0.9.0"]);
  assert.equal(await page.getByText("Versi terpasang", { exact: true }).count(), 1);
  assert.equal(await page.getByText("Belum dideploy").count(), 0);
  assert.equal(await page.getByText("Draft tidak boleh muncul").count(), 0);
  assert.equal(await page.evaluate(() => window.__changelogInjected), undefined);
  assert.equal(await page.locator('a[href^="javascript:"]').count(), 0);
  assert.equal(await page.locator("#release-v0\\.9\\.0").count(), 1);
  assert.equal((await page.content()).includes("test-only-github-secret"), false);
  const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
  assert.match(sitemap, /https:\/\/jatahin.example\/changelog/);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.equal(await page.locator(".app-frame").evaluate((element) => element.getBoundingClientRect().width), Math.min(width, 420));
  }
  mkdirSync(join(root, "artifacts/changelog"), { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: join(root, "artifacts/changelog/release-light.png"), fullPage: true });
  await page.getByRole("button", { name: /Gunakan tema gelap/ }).click();
  await page.screenshot({ path: join(root, "artifacts/changelog/release-dark.png"), fullPage: true });
  await page.goto(`${origin}/`);
  await page.getByRole("link", { name: "Pembaruan Jatahin", exact: true }).click();
  await page.waitForURL(`${origin}/changelog`);
  assert.equal(new URL(page.url()).pathname, "/changelog");
  assert.match(await page.getByRole("link", { name: /Jatahin v1.0.0/ }).textContent(), /v1.0.0/);
  assert.deepEqual(errors, []);
  const report = { publicChangelog: true, correctDeployedTag: true, futureAndDraftExcluded: true, escapedReleaseNotes: true, tokenNotExposed: true, mobileAndThemes: true, sitemapAndFooter: true, errors };
  writeFileSync(join(root, "artifacts/changelog/browser-verification.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
} catch (error) {
  console.error(log.slice(-2000)); throw error;
} finally {
  await browser?.close();
  if (server) {
    server.kill("SIGTERM");
    await new Promise((done) => { if (server.exitCode !== null) done(); else { server.once("exit", done); setTimeout(done, 3000); } });
  }
  rmSync(directory, { recursive: true, force: true });
}
