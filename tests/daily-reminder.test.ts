import { test } from "node:test";
import assert from "node:assert/strict";
import { createECDH, randomBytes } from "node:crypto";
import { reminderWindow, reminderMessage, retryDelaySeconds } from "../src/domain/daily-reminder";
import { cronAuthorized, pushConfig, configuredPush } from "../src/lib/push-env";
import { subscriptionSchema, subscribeSchema, disableSchema } from "../src/features/notifications/schema";

const key = createECDH("prime256v1");
key.generateKeys();
const subscription = {
  endpoint: "https://fcm.googleapis.com/wp/test-only",
  expirationTime: null,
  keys: { p256dh: key.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") },
};

test("pengingat mulai 12.00 WIB, berakhir 13.00 WIB, dan memakai tanggal Jakarta", () => {
  assert.equal(reminderWindow(new Date("2026-10-04T04:59:59Z")), null);
  assert.deepEqual(reminderWindow(new Date("2026-10-04T05:00:00Z")), {
    day: "2026-10-04", expiresAt: new Date("2026-10-04T06:00:00Z"), ttl: 3600,
  });
  assert.equal(reminderWindow(new Date("2026-10-04T05:59:59Z"))?.ttl, 1);
  assert.equal(reminderWindow(new Date("2026-10-04T06:00:00Z")), null);
  assert.equal(reminderWindow(new Date("2026-10-04T17:00:00Z")), null);
  assert.throws(() => reminderWindow(new Date("invalid")), /Waktu/);
});

test("pesan hanya pengingat umum, tujuan tetap Hari Ini, tag berbeda per tanggal", () => {
  const message = reminderMessage("2026-10-04");
  assert.equal(message.url, "/hari-ini");
  assert.match(message.body, /Kiki/);
  assert.doesNotMatch(JSON.stringify(message), /saldo|email|depositAmount|actualAmount/);
  assert.notEqual(message.tag, reminderMessage("2026-10-05").tag);
  for (const [idle, mood] of [[undefined, "ready"], [0, "happy"], [1, "ready"], [2, "waiting"], [3, "sad"], [40, "sad"]] as const) {
    const text = reminderMessage("2026-10-04", idle);
    assert.equal(text.mood, mood);
    assert.equal(text.tag, message.tag);
    assert.doesNotMatch(text.title + text.body, /\d|saldo/);
  }
  assert.equal(retryDelaySeconds(1), 300);
  assert.equal(retryDelaySeconds(2), 600);
  assert.equal(retryDelaySeconds(50), 900);
});

test("langganan menerima kunci kurva valid dan endpoint penyedia yang didukung", () => {
  assert.equal(subscriptionSchema.safeParse(subscription).success, true);
  for (const host of ["updates.push.services.mozilla.com", "web.push.apple.com", "wns2-test.notify.windows.com"]) {
    assert.equal(subscriptionSchema.safeParse({ ...subscription, endpoint: `https://${host}/test-only` }).success, true);
  }
  assert.equal(subscribeSchema.safeParse({ intent: "subscribe", subscription, userId: "injected" }).success, false);
  assert.equal(disableSchema.safeParse({ intent: "disable", userId: "injected" }).success, false);
});

test("SSRF, URL berkredensial, port khusus, host mirip, dan kunci rusak ditolak", () => {
  for (const endpoint of [
    "http://fcm.googleapis.com/test", "https://127.0.0.1/test", "https://169.254.169.254/latest/meta-data",
    "https://localhost/test", "https://fcm.googleapis.com.evil.invalid/test", "https://web.push.apple.com.evil.invalid/test",
    "https://user:pass@fcm.googleapis.com/test", "https://fcm.googleapis.com:444/test", "https://example.invalid/test",
  ]) assert.equal(subscriptionSchema.safeParse({ ...subscription, endpoint }).success, false, endpoint);
  assert.equal(subscriptionSchema.safeParse({ ...subscription, keys: { ...subscription.keys, auth: "short" } }).success, false);
  assert.equal(subscriptionSchema.safeParse({ ...subscription, keys: { ...subscription.keys, p256dh: Buffer.alloc(65, 4).toString("base64url") } }).success, false);
});

test("VAPID harus pasangan yang cocok dan secret cron wajib Bearer yang tepat", () => {
  const env = { VAPID_PUBLIC_KEY: key.getPublicKey().toString("base64url"), VAPID_PRIVATE_KEY: key.getPrivateKey().toString("base64url"), VAPID_SUBJECT: "https://jatahin.com" };
  assert.ok(pushConfig(env));
  assert.equal(pushConfig({}), null);
  assert.equal(pushConfig({ ...env, VAPID_PRIVATE_KEY: randomBytes(32).toString("base64url") }), null);
  assert.equal(pushConfig({ ...env, VAPID_SUBJECT: "https://localhost" }), null);
  const secret = "a".repeat(64);
  assert.equal(configuredPush(env), null);
  assert.ok(configuredPush({ ...env, CRON_SECRET: secret }));
  assert.equal(cronAuthorized(`Bearer ${secret}`, secret), true);
  for (const header of [null, secret, `Bearer ${"b".repeat(64)}`, "Bearer x"]) assert.equal(cronAuthorized(header, secret), false);
  assert.equal(cronAuthorized("Bearer short", "short"), false);
});
