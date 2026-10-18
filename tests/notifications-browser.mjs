import assert from "node:assert/strict";
import { createECDH, randomBytes, randomUUID } from "node:crypto";
import * as fs from "node:fs";

async function mockDevice(context, publicKey) {
  const key = createECDH("prime256v1"); key.generateKeys();
  await context.addInitScript(({ publicKey, fixture }) => {
    const binary = atob(publicKey.replaceAll("-", "+").replaceAll("_", "/"));
    const applicationServerKey = Uint8Array.from(binary, (c) => c.charCodeAt(0)).buffer;
    Object.defineProperty(Notification, "permission", { configurable: true, get: () => localStorage.getItem("test-push-permission") ?? "default" });
    Notification.requestPermission = async () => {
      localStorage.setItem("test-push-requests", String(Number(localStorage.getItem("test-push-requests") ?? 0) + 1));
      const permission = localStorage.getItem("test-push-choice") ?? "granted";
      localStorage.setItem("test-push-permission", permission); return permission;
    };
    const subscription = () => {
      const data = JSON.parse(localStorage.getItem("test-push-subscription"));
      return data ? { ...data, options: { applicationServerKey }, toJSON: () => data,
        unsubscribe: async () => { localStorage.removeItem("test-push-subscription"); return true; } } : null;
    };
    PushManager.prototype.getSubscription = async () => subscription();
    PushManager.prototype.subscribe = async (options) => {
      if (!options.userVisibleOnly || new Uint8Array(options.applicationServerKey).length !== 65) throw new Error("BadPushOptions");
      await new Promise((resolve) => setTimeout(resolve, 150));
      const endpoint = localStorage.getItem("test-push-endpoint") ?? fixture.endpoint;
      localStorage.setItem("test-push-subscription", JSON.stringify({ ...fixture, endpoint }));
      return subscription();
    };
  }, { publicKey, fixture: {
    endpoint: `https://fcm.googleapis.com/wp/browser-fixture-${randomUUID()}`,
    expirationTime: null,
    keys: { p256dh: key.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") },
  } });
}

export async function checkNotifications(page, context, browser, { db, userId, origin, publicKey, cronSecret }) {
  const endpoint = `${origin}/api/cron/daily-reminder`;
  assert.equal((await fetch(endpoint, { method: "POST" })).status, 401);
  assert.equal((await fetch(endpoint)).status, 405);
  const headers = { Authorization: `Bearer ${cronSecret}` };
  assert.equal((await fetch(`${endpoint}?now=2026-10-04`, { method: "POST", headers })).status, 400);
  assert.equal((await fetch(endpoint, { method: "POST", headers, body: "{}" })).status, 400);
  const cron = await fetch(endpoint, { method: "POST", headers });
  assert.equal(cron.status, 200);
  assert.equal(cron.headers.get("cache-control"), "no-store");
  assert.equal((await cron.json()).accepted, 0);
  const manifest = await (await fetch(`${origin}/manifest.webmanifest`)).json();
  assert.equal(manifest.start_url, "/beranda");
  assert.equal(manifest.display, "standalone");
  for (const icon of manifest.icons) {
    const response = await fetch(`${origin}${icon.src}`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /image\/png/);
  }
  const worker = await fetch(`${origin}/sw.js`);
  assert.equal(worker.headers.get("service-worker-allowed"), "/");
  assert.match(worker.headers.get("cache-control"), /no-store/);
  const authCookies = (await context.cookies()).filter((cookie) => cookie.name === "authjs.session-token");
  await mockDevice(context, publicKey);
  await page.goto(`${origin}/profil/pengingat`);
  const section = page.getByRole("region", { name: "Pengingat Kiki" });
  const toggle = section.getByRole("switch", { name: "Pengingat harian" });
  await toggle.waitFor();
  await page.waitForFunction(() => !document.querySelector('[role="switch"]').disabled);
  assert.equal(await toggle.getAttribute("aria-checked"), "false");
  await page.evaluate(() => localStorage.setItem("test-push-choice", "denied"));
  await toggle.click();
  await section.getByRole("alert").filter({ hasText: "Izin notifikasi diblokir" }).waitFor();
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: userId } })).dailyReminderEnabled, false);
  assert.equal(await db.pushSubscription.count({ where: { userId } }), 0);
  await page.evaluate(() => {
    localStorage.removeItem("test-push-permission");
    localStorage.setItem("test-push-choice", "granted");
    localStorage.setItem("test-push-endpoint", "https://127.0.0.1/private");
  });
  await page.reload();
  await page.waitForFunction(() => !document.querySelector('[role="switch"]').disabled);
  await toggle.click();
  await section.getByRole("alert").filter({ hasText: "Layanan push perangkat ini belum didukung" }).waitFor();
  assert.equal(await db.pushSubscription.count({ where: { userId } }), 0);
  await page.evaluate(() => localStorage.removeItem("test-push-endpoint"));
  await toggle.dblclick();
  await section.getByRole("status").filter({ hasText: "Pengingat aktif" }).waitFor();
  assert.equal(await db.pushSubscription.count({ where: { userId } }), 1);
  assert.equal(await toggle.getAttribute("aria-checked"), "true");
  const cookies = await context.cookies();
  assert.equal(cookies.find((cookie) => cookie.name === "jatahin-push-device").httpOnly, true);
  await page.reload();
  await section.getByText("Perangkat ini sudah terhubung.", { exact: true }).waitFor();
  const state = await page.evaluate(async () => ({
    script: (await navigator.serviceWorker.ready).active.scriptURL,
    caches: await caches.keys(),
  }));
  assert.equal(state.script, `${origin}/sw.js`);
  assert.deepEqual(state.caches, []);
  fs.mkdirSync("artifacts/notifications", { recursive: true });
  await page.screenshot({ path: "artifacts/notifications/profil-aktif.png", fullPage: true });
  await page.getByRole("button", { name: "Gunakan tema gelap" }).click();
  await page.setViewportSize({ width: 320, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await page.screenshot({ path: "artifacts/notifications/profil-aktif-dark.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Gunakan tema terang" }).click();
  await toggle.click();
  await section.getByRole("status").filter({ hasText: "Pengingat dimatikan" }).waitFor();
  assert.equal(await db.pushSubscription.count({ where: { userId } }), 0);
  await toggle.click();
  await section.getByRole("status").filter({ hasText: "Pengingat aktif" }).waitFor();
  const secondContext = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  try {
    await secondContext.addCookies(authCookies);
    await mockDevice(secondContext, publicKey);
    const second = await secondContext.newPage();
    await second.goto(`${origin}/profil/pengingat`);
    const other = second.getByRole("region", { name: "Pengingat Kiki" });
    await other.getByRole("button", { name: "Aktifkan di perangkat ini" }).click();
    await other.getByRole("status").filter({ hasText: "Pengingat aktif" }).waitFor();
    assert.equal(await db.pushSubscription.count({ where: { userId } }), 2);
    await page.goto(`${origin}/profil`);
    await page.getByRole("button", { name: "Keluar dari akun" }).click();
    await page.waitForURL(`${origin}/masuk`);
    assert.equal(await db.pushSubscription.count({ where: { userId } }), 1);
    await other.getByRole("switch").click();
    await other.getByRole("status").filter({ hasText: "Pengingat dimatikan" }).waitFor();
    assert.equal(await db.pushSubscription.count({ where: { userId } }), 0);
  } finally { await secondContext.close(); }
  await context.addCookies(authCookies);
  await page.goto(`${origin}/profil`);
}
