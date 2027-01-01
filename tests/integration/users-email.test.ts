import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createECDH, randomBytes, randomUUID } from "node:crypto";
import { userGroup } from "../../src/domain/user-activity";
import { db } from "../../src/server/db";
import { audienceCounts, createCampaign, dispatchCampaign, recentCampaigns, setEmailOptOut } from "../../src/server/email/campaigns";
import type { EmailOutcome, OutgoingEmail } from "../../src/server/email/transport";
import { broadcastAudience } from "../../src/server/notifications/broadcast";
import { savePushSubscription } from "../../src/server/notifications/subscriptions";
import { groupCounts, listUsers, userDetail } from "../../src/server/queries/users";
import { deactivateUser, reactivateUser } from "../../src/server/services/manage-users";

const url = process.env.DATABASE_URL;
if (!url || new URL(url).pathname !== "/jatahku_test") throw new Error("Gunakan database terpisah bernama jatahku_test.");
process.env.AUTH_SECRET = "rahasia-uji-yang-cukup-panjang-123456";
process.env.ADMIN_EMAIL = "bos@example.invalid";
const origin = new URL("https://jatahin.test"), now = new Date(), mark = randomUUID().slice(0, 8);
const content = { template: "kangen", subject: "Kiki kangen", heading: "Halo {nama}", body: "Yuk mampir lagi hari ini." };
const users: string[] = [], campaigns: string[] = [];
async function person(name: string, days: number, email = `${name}-${mark}@example.invalid`) {
  const user = await db.user.create({ data: { googleSubject: `email-${randomUUID()}`, email, name: `${name} ${mark}`, lastActiveAt: new Date(now.getTime() - days * 86_400_000) } });
  users.push(user.id);
  return user;
}
const campaign = async (data: Parameters<typeof createCampaign>[0]) => { const id = await createCampaign(data, now); campaigns.push(id); return id; };
const sink = (reply: (email: OutgoingEmail) => EmailOutcome = () => ({ status: "accepted" })) => {
  const sent: string[] = [];
  return { sent, send: async (email: OutgoingEmail) => { sent.push(email.to.address); return reply(email); } };
};
// Pengguna dari berkas tes lain disingkirkan dari kelompok penerima, lalu dikembalikan.
let others: string[] = [];
before(async () => {
  others = (await db.user.findMany({ where: { emailOptOutAt: null }, select: { id: true } })).map(({ id }) => id);
  await db.user.updateMany({ where: { id: { in: others } }, data: { emailOptOutAt: now } });
});
after(async () => {
  await db.user.updateMany({ where: { id: { in: others } }, data: { emailOptOutAt: null } });
  await db.emailCampaign.deleteMany({ where: { id: { in: campaigns } } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

test("kelompok di database sama dengan aturan domain, dan pencarian tetap di dalam kelompok", async () => {
  const first = await groupCounts(now);
  const rows = [await person("aktif", 2), await person("jarang", 12), await person("pasif", 90)];
  const counts = await groupCounts(now);
  assert.deepEqual([counts.aktif - first.aktif, counts.jarang - first.jarang, counts.pasif - first.pasif], [1, 1, 1]);
  for (const row of rows) {
    const list = await listUsers({ group: userGroup(row, now), search: mark, page: 99 }, now);
    assert.deepEqual([list.page, list.rows.map(({ id }) => id)], [1, [row.id]]);
  }
  assert.equal((await listUsers({ search: `PASIF-${mark}`, page: 1 }, now)).total, 1);
  assert.equal((await userDetail(rows[0].id))?.lastRecordAt, null);
  assert.equal(await userDetail("tidakada"), null);
});

test("akun nonaktif kehilangan push dan email, lalu kembali seperti semula", async () => {
  const user = await person("tutup", 1);
  const key = createECDH("prime256v1"); key.generateKeys();
  await savePushSubscription(user.id, randomBytes(32).toString("hex"), {
    endpoint: `https://fcm.googleapis.com/wp/${randomUUID()}`, expirationTime: null,
    keys: { p256dh: key.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") },
  });
  const listed = async () => (await broadcastAudience()).people.some(({ id }) => id === user.id);
  assert.equal(await listed(), true);
  await deactivateUser(user.id, "Aktivitas tidak wajar", now);
  await deactivateUser(user.id, "Alasan diperbaiki", new Date(now.getTime() + 5000));
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  assert.deepEqual([row.deactivatedReason, row.deactivatedAt?.getTime()], ["Alasan diperbaiki", now.getTime()]);
  assert.equal(await listed(), false);
  await assert.rejects(campaign({ ...content, requestKey: randomUUID(), audience: "satu", userId: user.id }), /nonaktif/);
  await reactivateUser(user.id);
  assert.equal(await listed(), true);
  const boss = await person("bos", 0, "bos@example.invalid");
  await assert.rejects(deactivateUser(boss.id, "Salah pencet tombol"), /admin/);
  await assert.rejects(reactivateUser("tidakada"), /tidak ditemukan/);
});

test("email terkirim sekali, yang berhenti dilewati, dan yang ditolak tidak diulang", async () => {
  await db.user.updateMany({ where: { id: { in: users } }, data: { emailOptOutAt: now } });
  const good = await person("baik", 60), bad = await person("salah", 60), left = await person("pergi", 60);
  assert.equal((await audienceCounts(now)).pasif, 3);
  const requestKey = randomUUID();
  const id = await campaign({ ...content, requestKey, audience: "pasif" });
  assert.equal(await createCampaign({ ...content, requestKey, audience: "pasif" }, now), id);
  await setEmailOptOut(left.id, true);
  const { sent, send } = sink(({ to }) => to.address === bad.email ? { status: "rejected", reason: "ditolak" } : { status: "accepted" });
  const runs = await Promise.all([dispatchCampaign(id, { send, origin }), dispatchCampaign(id, { send, origin })]);
  assert.equal(runs[0].accepted + runs[1].accepted, 1);
  assert.deepEqual(sent.sort(), [good.email, bad.email].sort());
  assert.deepEqual(await dispatchCampaign(id, { send, origin }), { accepted: 0, waiting: 0, problem: null });
  const history = (await recentCampaigns()).find((item) => item.id === id)!;
  assert.deepEqual([history.recipients, history.sent, history.waiting], [3, 1, 0]);
  assert.equal((await userDetail(good.id))?.lastEmail?.campaign.subject, content.subject);
});

test("server email bermasalah menghentikan antrean tanpa menghabiskan percobaan", async () => {
  await db.user.updateMany({ where: { id: { in: users } }, data: { emailOptOutAt: now } });
  for (let index = 0; index < 6; index++) await person(`antre${index}`, 60);
  const id = await campaign({ ...content, requestKey: randomUUID(), audience: "pasif" });
  const down = sink(() => ({ status: "down", reason: "Login SMTP ditolak." }));
  for (let round = 0; round < 4; round++) {
    const result = await dispatchCampaign(id, { send: down.send, origin });
    assert.deepEqual([result.accepted, result.waiting, result.problem], [0, 6, "Login SMTP ditolak."]);
  }
  assert.ok(down.sent.length <= 8);
  const up = sink();
  assert.deepEqual(await dispatchCampaign(id, { send: up.send, origin }), { accepted: 6, waiting: 0, problem: null });
  assert.equal(new Set(up.sent).size, 6);
});
