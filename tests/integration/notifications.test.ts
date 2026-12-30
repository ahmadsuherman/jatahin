import { after, test } from "node:test";
import assert from "node:assert/strict";
import { createECDH, randomBytes, randomUUID } from "node:crypto";
import { db } from "../../src/server/db";
import { savePushSubscription, detachPushDevice, disableDailyReminder } from "../../src/server/notifications/subscriptions";
import { dispatchDailyReminders } from "../../src/server/notifications/daily-reminder";
import { parseDay } from "../../src/lib/calendar";

const url = process.env.DATABASE_URL;
if (!url || new URL(url).pathname !== "/jatahku_test") throw new Error("Gunakan database terpisah bernama jatahku_test.");
const prefix = `notifications-test-${randomUUID()}`;
const users: string[] = [];
const key = createECDH("prime256v1"); key.generateKeys();
const keys = { p256dh: key.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") };
const now = new Date("2026-10-04T05:00:00Z");
const hash = () => randomBytes(32).toString("hex");
const payload = () => ({ endpoint: `https://fcm.googleapis.com/wp/${prefix}-${randomUUID()}`, keys, expirationTime: null });
async function account() {
  const user = await db.user.create({ data: { googleSubject: `${prefix}-${randomUUID()}`, email: "push@example.invalid" } });
  users.push(user.id); return user;
}
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

test("default nonaktif, langganan per perangkat, logout dan opt-out hanya akun pemilik", async () => {
  const owner = await account(), other = await account();
  assert.equal(owner.dailyReminderEnabled, false);
  const device = hash();
  const data = payload();
  const first = await savePushSubscription(owner.id, device, data);
  const again = await savePushSubscription(owner.id, device, data);
  assert.equal(first.id, again.id);
  assert.equal(await db.pushSubscription.count({ where: { userId: owner.id } }), 1);
  const second = await savePushSubscription(owner.id, hash(), payload());
  await detachPushDevice(other.id, device);
  assert.ok(await db.pushSubscription.findUnique({ where: { id: first.id } }));
  await detachPushDevice(owner.id, device);
  assert.equal(await db.pushSubscription.findUnique({ where: { id: first.id } }), null);
  assert.ok(await db.pushSubscription.findUnique({ where: { id: second.id } }));
  const otherDevice = await savePushSubscription(other.id, hash(), payload());
  await disableDailyReminder(owner.id);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: owner.id } })).dailyReminderEnabled, false);
  assert.equal(await db.pushSubscription.count({ where: { userId: owner.id } }), 0);
  assert.ok(await db.pushSubscription.findUnique({ where: { id: otherDevice.id } }));
  await disableDailyReminder(other.id);
});

test("endpoint berpindah akun hanya dengan kunci langganan sama; subscription lama dilepaskan", async () => {
  const owner = await account(), other = await account();
  const device = hash(), data = payload();
  const first = await savePushSubscription(owner.id, device, data);
  await assert.rejects(savePushSubscription(other.id, hash(), { ...data, keys: { ...keys, auth: randomBytes(16).toString("base64url") } }), /tidak dapat/);
  const moved = await savePushSubscription(other.id, device, data);
  assert.equal(moved.userId, other.id);
  assert.equal(await db.pushSubscription.findUnique({ where: { id: first.id } }), null);
  await disableDailyReminder(other.id);
});

test("cron concurrent, request ulang dan hari berikutnya tidak menggandakan pengiriman sukses", async () => {
  const owner = await account(), off = await account();
  const active = await savePushSubscription(owner.id, hash(), payload());
  await savePushSubscription(off.id, hash(), payload());
  await db.user.update({ where: { id: off.id }, data: { dailyReminderEnabled: false } });
  const calls: string[] = [];
  const send = async (recipient: { endpoint: string }, message: { url: string }, ttl: number) => {
    calls.push(recipient.endpoint); assert.equal(message.url, "/hari-ini"); assert.ok(ttl > 3500 && ttl <= 3600);
    await new Promise((resolve) => setTimeout(resolve, 30)); return { status: "accepted" as const };
  };
  await Promise.all([dispatchDailyReminders({ now, send }), dispatchDailyReminders({ now, send })]);
  await dispatchDailyReminders({ now, send });
  assert.deepEqual(calls, [active.endpoint]);
  assert.equal(await db.pushDelivery.count({ where: { subscriptionId: active.id, status: "SENT" } }), 1);
  await dispatchDailyReminders({ now: new Date("2026-10-05T05:00:00Z"), send });
  assert.equal(calls.length, 2);
  await disableDailyReminder(owner.id); await disableDailyReminder(off.id);
});

test("retry bertahap, batas tiga percobaan, lease kedaluwarsa dan endpoint 410 dibersihkan", async () => {
  const owner = await account();
  const active = await savePushSubscription(owner.id, hash(), payload());
  let attempts = 0;
  const retry = async () => { attempts++; return { status: "retry" as const, statusCode: 503 }; };
  await dispatchDailyReminders({ now, send: retry });
  await dispatchDailyReminders({ now: new Date("2026-10-04T05:04:00Z"), send: retry });
  assert.equal(attempts, 1);
  await dispatchDailyReminders({ now: new Date("2026-10-04T05:05:10Z"), send: retry });
  await dispatchDailyReminders({ now: new Date("2026-10-04T05:15:20Z"), send: retry });
  await dispatchDailyReminders({ now: new Date("2026-10-04T05:30:00Z"), send: retry });
  assert.equal(attempts, 3);
  await db.pushDelivery.updateMany({ where: { subscriptionId: active.id }, data: { status: "SENDING", attempts: 1, leaseUntil: new Date("2026-10-04T05:00:30Z") } });
  await dispatchDailyReminders({ now: new Date("2026-10-04T05:00:20Z"), send: retry });
  assert.equal(attempts, 3);
  await dispatchDailyReminders({ now: new Date("2026-10-04T05:01:00Z"), send: async () => ({ status: "expired" }) });
  assert.equal(await db.pushSubscription.findUnique({ where: { id: active.id } }), null);
  assert.equal(await db.pushDelivery.count({ where: { subscriptionId: active.id } }), 0);
});

test("di luar jadwal tidak mengirim; retensi dan pengecualian browser dibatasi", async () => {
  const owner = await account();
  const active = await savePushSubscription(owner.id, hash(), payload());
  const send = async () => { throw new Error("ProviderUnavailable"); };
  assert.equal((await dispatchDailyReminders({ now: new Date("2026-10-04T04:59:00Z"), send })).outsideWindow, true);
  assert.equal(await db.pushDelivery.count({ where: { subscriptionId: active.id } }), 0);
  await db.pushDelivery.create({ data: { subscriptionId: active.id, reminderOn: parseDay("2026-09-20"), status: "SENT" } });
  assert.equal((await dispatchDailyReminders({ now, send })).failed, 1);
  assert.equal(await db.pushDelivery.count({ where: { subscriptionId: active.id, reminderOn: parseDay("2026-09-20") } }), 0);
  await disableDailyReminder(owner.id);
});

test("ekspresi Kiki di pengingat mengikuti catatan terakhir pemilik perangkat", async () => {
  const day = (offset: number) => new Date(now.getTime() + offset * 86_400_000);
  const moods = new Map<string, string>();
  const expected = new Map<string, string>();
  const cycles: string[] = [];
  for (const [idle, mood] of [[null, "ready"], [0, "happy"], [2, "waiting"], [5, "sad"]] as const) {
    const user = await account(), subscription = payload();
    await savePushSubscription(user.id, hash(), subscription);
    expected.set(subscription.endpoint, mood);
    if (idle === null) continue;
    const cycle = await db.cycle.create({ data: {
      userId: user.id, requestKey: randomUUID(), startsOn: parseDay("2026-09-20"), endsOn: parseDay("2026-10-20"), depositAmount: 1_000_000, paydaySnapshot: 20,
      extraExpenses: { create: [-idle, -9].map((offset) => ({ requestKey: randomUUID(), spentOn: parseDay("2026-09-21"), name: "Kopi", amount: 1_000, createdAt: day(offset) })) },
    } });
    cycles.push(cycle.id);
  }
  await dispatchDailyReminders({ now, send: async (recipient, message) => {
    moods.set(recipient.endpoint, message.mood ?? "");
    return { status: "accepted" };
  } });
  for (const [endpoint, mood] of expected) assert.equal(moods.get(endpoint), mood);
  await db.extraExpense.deleteMany({ where: { cycleId: { in: cycles } } });
  await db.cycle.deleteMany({ where: { id: { in: cycles } } });
});
