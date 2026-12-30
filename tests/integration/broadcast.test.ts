import { after, test } from "node:test";
import assert from "node:assert/strict";
import { createECDH, randomBytes, randomUUID } from "node:crypto";
import { db } from "../../src/server/db";
import { broadcastAudience, createBroadcast, dispatchBroadcast, recentBroadcasts, sendTestPush } from "../../src/server/notifications/broadcast";
import { disableDailyReminder, savePushSubscription } from "../../src/server/notifications/subscriptions";
import type { PushSendResult } from "../../src/server/notifications/send-push";

const url = process.env.DATABASE_URL;
if (!url || new URL(url).pathname !== "/jatahku_test") throw new Error("Gunakan database terpisah bernama jatahku_test.");
const users: string[] = [], broadcasts: string[] = [];
const key = createECDH("prime256v1"); key.generateKeys();
const keys = { p256dh: key.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") };
const content = { title: "Kabar", body: "Fitur baru", page: "/tabungan" as const, mood: "party" as const };
async function subscriber() {
  const user = await db.user.create({ data: { googleSubject: `broadcast-${randomUUID()}`, email: "push@example.invalid" } });
  users.push(user.id);
  return { id: user.id, device: await savePushSubscription(user.id, randomBytes(32).toString("hex"), { endpoint: `https://fcm.googleapis.com/wp/${randomUUID()}`, keys, expirationTime: null }) };
}
after(async () => {
  await db.pushBroadcast.deleteMany({ where: { id: { in: broadcasts } } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

test("terkirim sekali per perangkat, yang gagal bisa dilanjutkan, yang mati tidak dikirimi", async () => {
  await db.user.updateMany({ data: { dailyReminderEnabled: false } });
  await assert.rejects(createBroadcast({ ...content, requestKey: randomUUID() }), /Belum ada perangkat/);
  const good = await subscriber(), flaky = await subscriber(), gone = await subscriber(), off = await subscriber();
  await savePushSubscription(good.id, randomBytes(32).toString("hex"), { endpoint: `https://fcm.googleapis.com/wp/${randomUUID()}`, keys, expirationTime: null });
  const { people, ...total } = await broadcastAudience();
  assert.deepEqual(total, { devices: 5, users: 4 });
  assert.equal(people.length, 4);
  assert.equal(people.find((person) => person.id === good.id)?.devices, 2);
  await db.pushSubscription.deleteMany({ where: { userId: good.id, id: { not: good.device.id } } });
  const requestKey = randomUUID();
  const id = await createBroadcast({ ...content, requestKey });
  broadcasts.push(id);
  assert.equal(await createBroadcast({ ...content, requestKey }), id);
  await disableDailyReminder(off.id);
  const calls: string[] = [];
  let down = true;
  const send = async (recipient: { endpoint: string }, message: { url: string }, ttl: number): Promise<PushSendResult> => {
    assert.equal(message.url, "/tabungan"); assert.equal(ttl, 86_400);
    calls.push(recipient.endpoint);
    if (recipient.endpoint === gone.device.endpoint) return { status: "expired" };
    if (recipient.endpoint === flaky.device.endpoint && down) return { status: "retry", statusCode: 503 };
    return { status: "accepted" };
  };
  const [first, second] = await Promise.all([dispatchBroadcast(id, { send }), dispatchBroadcast(id, { send })]);
  assert.equal(first.accepted + second.accepted, 1);
  assert.equal(calls.filter((endpoint) => endpoint === good.device.endpoint).length, 1);
  assert.ok(!calls.includes(off.device.endpoint));
  assert.equal((await recentBroadcasts()).find((item) => item.id === id)?.waiting, 1);
  down = false;
  assert.deepEqual(await dispatchBroadcast(id, { send }), { accepted: 1, failed: 0, removed: 0, skipped: 0, waiting: 0 });
  const row = await db.pushBroadcast.findUniqueOrThrow({ where: { id } });
  assert.deepEqual([row.devices, row.accepted], [4, 2]);
  assert.equal(await db.pushSubscription.findUnique({ where: { id: gone.device.id } }), null);
});

test("percobaan hanya ke perangkat admin dan tidak masuk riwayat", async () => {
  const admin = await subscriber(); await subscriber();
  const before = await db.pushBroadcast.count();
  const calls: string[] = [];
  const send = async (recipient: { endpoint: string }) => { calls.push(recipient.endpoint); return { status: "accepted" as const }; };
  assert.equal(await sendTestPush(admin.id, content, { send }), 1);
  assert.deepEqual(calls, [admin.device.endpoint]);
  assert.equal(await db.pushBroadcast.count(), before);
  await disableDailyReminder(admin.id);
  await assert.rejects(sendTestPush(admin.id, content, { send }), /Nyalakan Pengingat/);
});
