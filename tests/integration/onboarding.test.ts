import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../../src/server/db";
import { applyCycleRoutines } from "../../src/server/services/apply-cycle-routines";
import { markOnboardingSeen } from "../../src/server/services/mark-onboarding-seen";
import { todayKey, parseDay, DAY_MS } from "../../src/lib/calendar";

const url = process.env.DATABASE_URL;
if (!url || new URL(url).pathname !== "/jatahku_test") throw new Error("Gunakan database terpisah bernama jatahku_test.");
const prefix = `onboarding-test-${randomUUID()}`;
const today = todayKey();
const offset = (days: number) => new Date(parseDay(today).getTime() + days * DAY_MS);
let owner: string, other: string, cycleId: string;

before(async () => {
  owner = (await db.user.create({ data: { googleSubject: `${prefix}-owner`, email: "owner@example.invalid", paydayDay: 25 } })).id;
  other = (await db.user.create({ data: { googleSubject: `${prefix}-other`, email: "other@example.invalid", paydayDay: 25 } })).id;
  cycleId = (await db.cycle.create({ data: { userId: owner, requestKey: randomUUID(), startsOn: offset(-2), endsOn: offset(3), depositAmount: 1000000, paydaySnapshot: 25 } })).id;
});

after(async () => {
  const users = [owner, other].filter(Boolean);
  await db.extraExpense.deleteMany({ where: { cycle: { userId: { in: users } } } });
  await db.dailyTarget.deleteMany({ where: { cycle: { userId: { in: users } } } });
  await db.cycle.deleteMany({ where: { userId: { in: users } } });
  await db.planTemplate.deleteMany({ where: { userId: { in: users } } });
  await db.user.deleteMany({ where: { googleSubject: { startsWith: prefix } } });
  await db.$disconnect();
});

test("cycle kosong membutuhkan rutinitas aktif milik pemiliknya", async () => {
  await db.planTemplate.create({ data: { userId: other, name: "Rutinitas orang lain", plannedAmount: 90000, activeDaysMask: 127 } });
  await db.planTemplate.create({ data: { userId: owner, name: "Diarsipkan", plannedAmount: 80000, activeDaysMask: 127, archivedAt: new Date() } });
  await assert.rejects(applyCycleRoutines(owner, cycleId), /Tambahkan pengeluaran rutin/);
  await assert.rejects(applyCycleRoutines(other, cycleId), /tidak ditemukan/);
  assert.equal(await db.dailyTarget.count({ where: { cycleId } }), 0);
});

test("hari aktif di luar seluruh periode ditolak tanpa target sebagian", async () => {
  const fourthDay = offset(4);
  const mask = 1 << ((fourthDay.getUTCDay() + 6) % 7);
  const template = await db.planTemplate.create({ data: { userId: owner, name: "Belum jadwalnya", plannedAmount: 10000, activeDaysMask: mask } });
  await assert.rejects(applyCycleRoutines(owner, cycleId), /Hari atau tanggal yang dipilih/);
  assert.equal(await db.dailyTarget.count({ where: { cycleId } }), 0);
  await db.planTemplate.update({ where: { id: template.id }, data: { archivedAt: new Date() } });
});

test("penerapan concurrent hanya sekali, sejak tanggal mulai, semua template aktif menjadi snapshot", async () => {
  await db.planTemplate.createMany({ data: [
    { userId: owner, name: "Sarapan", plannedAmount: 15000, activeDaysMask: 127, sortOrder: 0 },
    { userId: owner, name: "Makan siang", plannedAmount: 25000, activeDaysMask: 127, sortOrder: 1 },
  ] });
  await db.extraExpense.create({ data: { cycleId, requestKey: randomUUID(), spentOn: offset(-1), name: "Transportasi", amount: 10000 } });
  const results = await Promise.allSettled([applyCycleRoutines(owner, cycleId), applyCycleRoutines(owner, cycleId)]);
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  const targets = await db.dailyTarget.findMany({ where: { cycleId } });
  assert.equal(targets.length, 10);
  assert.equal(targets.reduce((total, target) => total + target.plannedAmount, 0), 200000);
  assert.equal(targets.every((target) => target.targetOn >= offset(-2) && target.targetOn < offset(3)), true);
  assert.equal(targets.every((target) => !target.paidAt && target.actualAmount === null), true);
  assert.equal(await db.extraExpense.count({ where: { cycleId } }), 1);
});

test("penerapan ulang tidak mengubah pembayaran dan snapshot yang sudah tersimpan", async () => {
  const target = await db.dailyTarget.findFirstOrThrow({ where: { cycleId } });
  await db.dailyTarget.update({ where: { id: target.id }, data: { actualAmount: 17000, paidAt: new Date() } });
  await db.planTemplate.update({ where: { id: target.templateId }, data: { name: "Diubah", plannedAmount: 40000 } });
  await assert.rejects(applyCycleRoutines(owner, cycleId), /sudah memiliki target/);
  const saved = await db.dailyTarget.findUniqueOrThrow({ where: { id: target.id } });
  assert.equal(saved.name, target.name);
  assert.equal(saved.plannedAmount, target.plannedAmount);
  assert.equal(saved.actualAmount, 17000);
  assert.ok(saved.paidAt);
});

test("cycle selesai, belum mulai, dan ID tidak dikenal ditolak", async () => {
  for (const [start, end] of [[-5, -3], [4, 6]]) {
    const cycle = await db.cycle.create({ data: { userId: owner, requestKey: randomUUID(), startsOn: offset(start), endsOn: offset(end), depositAmount: 100000, paydaySnapshot: 25 } });
    await assert.rejects(applyCycleRoutines(owner, cycle.id), /tidak ditemukan/);
    assert.equal(await db.dailyTarget.count({ where: { cycleId: cycle.id } }), 0);
  }
  await assert.rejects(applyCycleRoutines(owner, "unknown"), /tidak ditemukan/);
});

test("status panduan per akun, tersimpan sekali, dan akun tidak dikenal ditolak", async () => {
  await Promise.all([markOnboardingSeen(owner), markOnboardingSeen(owner)]);
  const seen = (await db.user.findUniqueOrThrow({ where: { id: owner } })).onboardingSeenAt;
  assert.ok(seen);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: other } })).onboardingSeenAt, null);
  await markOnboardingSeen(owner);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: owner } })).onboardingSeenAt?.getTime(), seen.getTime());
  await assert.rejects(markOnboardingSeen("unknown"), /tidak ditemukan/);
});
