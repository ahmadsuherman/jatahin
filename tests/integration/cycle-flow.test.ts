import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../../src/server/db";
import { createCycle } from "../../src/server/services/create-cycle";
import { applyCycleRoutines } from "../../src/server/services/apply-cycle-routines";
import { saveExpense } from "../../src/server/services/manage-expense";
import { updateTarget } from "../../src/server/services/update-target";
import { cycleSchema } from "../../src/features/cycles/schema";
import { calculateBudget } from "../../src/domain/calculate-budget";
import { DAY_MS, dayKey, parseDay, todayKey } from "../../src/lib/calendar";

if (!process.env.DATABASE_URL || new URL(process.env.DATABASE_URL).pathname !== "/jatahku_test")
  throw new Error("Gunakan database terpisah bernama jatahku_test.");
const users: string[] = [];
const today = todayKey();
const offset = (days: number) => dayKey(new Date(parseDay(today).getTime() + days * DAY_MS));
async function makeUser(paydayDay: number | null = null) {
  const user = await db.user.create({ data: { googleSubject: `cycle-flow-${randomUUID()}`, email: "flow@example.invalid", paydayDay } });
  users.push(user.id);
  return user;
}
const input = (start = -3, end = 4) => cycleSchema.parse({ startsOn: offset(start), endsOn: offset(end), depositAmount: "500000", requestKey: randomUUID() });
const routine = (userId: string) => db.planTemplate.create({ data: { userId, name: "Makan", plannedAmount: 15000, activeDaysMask: 127 } });

after(async () => {
  await db.extraExpense.deleteMany({ where: { cycle: { userId: { in: users } } } });
  await db.dailyTarget.deleteMany({ where: { cycle: { userId: { in: users } } } });
  await db.cycle.deleteMany({ where: { userId: { in: users } } });
  await db.planTemplate.deleteMany({ where: { userId: { in: users } } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

test("akun tanpa tanggal gajian membuat target sejak tanggal mulai lampau tanpa pembayaran otomatis", async () => {
  const user = await makeUser();
  await routine(user.id);
  const data = input();
  const cycle = await createCycle(user.id, data);
  assert.equal(dayKey(cycle.startsOn), offset(-3));
  assert.equal(dayKey(cycle.endsOn), offset(4));
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: user.id } })).paydayDay, null);
  const targets = await db.dailyTarget.findMany({ where: { cycleId: cycle.id }, orderBy: { targetOn: "asc" } });
  assert.deepEqual(targets.map((target) => dayKey(target.targetOn)), [-3, -2, -1, 0, 1, 2, 3].map(offset));
  assert.ok(targets.every((target) => target.paidAt === null && target.actualAmount === null));
  const budget = calculateBudget({ depositAmount: cycle.depositAmount, startsOn: data.startsOn, endsOn: data.endsOn, today, targets, extras: [] });
  assert.equal(budget.balance, 500000);
  assert.equal(budget.remainingTarget, 105000);
  assert.equal(budget.remainingDays, 4);
  assert.equal(budget.safePerDay, 98750);
  await updateTarget(user.id, { id: targets[0].id, version: 0, operation: "pay", actualAmount: 17000 });
  const recorded = await db.dailyTarget.findMany({ where: { cycleId: cycle.id } });
  const updatedBudget = calculateBudget({ depositAmount: cycle.depositAmount, startsOn: data.startsOn, endsOn: data.endsOn, today, targets: recorded, extras: [] });
  assert.equal(updatedBudget.balance, 483000);
  assert.equal(updatedBudget.remainingTarget, 90000);
  assert.equal(updatedBudget.safePerDay, 98250);
  await saveExpense(user.id, { cycleId: cycle.id, requestKey: randomUUID(), spentOn: offset(-2), name: "Catatan sebelumnya", amount: 25000, note: "" });
  assert.equal((await db.extraExpense.findFirstOrThrow({ where: { cycleId: cycle.id } })).amount, 25000);
});

test("penerapan rutinitas belakangan memiliki rentang yang sama dengan rutinitas yang sudah disiapkan", async () => {
  const user = await makeUser();
  const cycle = await createCycle(user.id, input());
  await routine(user.id);
  assert.equal(await applyCycleRoutines(user.id, cycle.id), 7);
  const targets = await db.dailyTarget.findMany({ where: { cycleId: cycle.id }, orderBy: { targetOn: "asc" } });
  assert.deepEqual(targets.map((target) => dayKey(target.targetOn)), [-3, -2, -1, 0, 1, 2, 3].map(offset));
  assert.ok(targets.every((target) => target.paidAt === null && target.actualAmount === null));
});

test("periode berjalan menolak periode lain meskipun rentangnya tidak bertumpuk; retry tetap idempoten", async () => {
  const user = await makeUser();
  const data = input();
  const original = await createCycle(user.id, data);
  assert.equal((await createCycle(user.id, data)).id, original.id);
  await assert.rejects(createCycle(user.id, input(-12, -5)), /masih berjalan/);
  await assert.rejects(createCycle(user.id, input()), /masih berjalan/);
  assert.equal(await db.cycle.count({ where: { userId: user.id } }), 1);
  const other = await makeUser();
  assert.ok(await createCycle(other.id, input()));
});

test("tanggal akhir hari ini sudah selesai dan memungkinkan periode baru tanpa mengubah catatan lama", async () => {
  const user = await makeUser(25);
  const template = await routine(user.id);
  const old = await db.cycle.create({ data: {
    userId: user.id, startsOn: parseDay(offset(-7)), endsOn: parseDay(today),
    depositAmount: 100000, paydaySnapshot: 25, requestKey: randomUUID(),
  } });
  await db.dailyTarget.createMany({ data: [
    { cycleId: old.id, templateId: template.id, targetOn: parseDay(offset(-2)), name: "Makan dahulu", plannedAmount: 15000, actualAmount: 17000, paidAt: new Date() },
    { cycleId: old.id, templateId: template.id, targetOn: parseDay(offset(-1)), name: "Belum dicatat", plannedAmount: 15000 },
  ] });
  const before = await db.cycle.findUniqueOrThrow({ where: { id: old.id }, include: { dailyTargets: { orderBy: { targetOn: "asc" } } } });
  await createCycle(user.id, input(0, 7));
  const after = await db.cycle.findUniqueOrThrow({ where: { id: old.id }, include: { dailyTargets: { orderBy: { targetOn: "asc" } } } });
  assert.deepEqual(after, before);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: user.id } })).paydayDay, 25);
});

test("periode yang seluruhnya lampau tetap memiliki target belum dibayar dan dapat diisi melalui Riwayat", async () => {
  const user = await makeUser();
  await routine(user.id);
  const past = await createCycle(user.id, input(-10, -5));
  const targets = await db.dailyTarget.findMany({ where: { cycleId: past.id }, orderBy: { targetOn: "asc" } });
  assert.deepEqual(targets.map((target) => dayKey(target.targetOn)), [-10, -9, -8, -7, -6].map(offset));
  assert.ok(targets.every((target) => target.paidAt === null && target.actualAmount === null));
  await updateTarget(user.id, { id: targets[0].id, version: 0, operation: "pay", actualAmount: 14000 });
  assert.equal((await db.dailyTarget.findUniqueOrThrow({ where: { id: targets[0].id } })).actualAmount, 14000);
  const active = await createCycle(user.id, input(0, 1));
  assert.equal(await db.dailyTarget.count({ where: { cycleId: active.id } }), 1);
  await assert.rejects(createCycle(user.id, input(1, 3)), /hari ini atau sebelumnya/);
});

test("rutinitas dengan hari aktif hanya pada tanggal lampau tetap diterapkan ke periode berjalan", async () => {
  const user = await makeUser();
  const cycle = await createCycle(user.id, input(-3, 1));
  const activeDaysMask = 1 << ((parseDay(offset(-3)).getUTCDay() + 6) % 7);
  await db.planTemplate.create({ data: { userId: user.id, name: "Pengeluaran sebelumnya", plannedAmount: 15000, activeDaysMask } });
  assert.equal(await applyCycleRoutines(user.id, cycle.id), 1);
  const target = await db.dailyTarget.findFirstOrThrow({ where: { cycleId: cycle.id } });
  assert.equal(dayKey(target.targetOn), offset(-3));
  assert.equal(target.paidAt, null);
  assert.equal(target.actualAmount, null);
});

test("periode lama yang memiliki sebagian target tidak diisi ulang saat retry atau penerapan ulang", async () => {
  const user = await makeUser(25);
  const template = await routine(user.id);
  const data = input();
  const cycle = await db.cycle.create({ data: {
    userId: user.id, startsOn: parseDay(data.startsOn), endsOn: parseDay(data.endsOn),
    depositAmount: data.depositAmount, requestKey: data.requestKey, paydaySnapshot: 25,
  } });
  await db.dailyTarget.create({ data: {
    cycleId: cycle.id, templateId: template.id, targetOn: parseDay(today), name: "Makan lama",
    plannedAmount: 15000, actualAmount: 17000, paidAt: new Date(),
  } });
  const detail = () => db.cycle.findUniqueOrThrow({ where: { id: cycle.id }, include: { dailyTargets: true } });
  const before = await detail();
  assert.equal((await createCycle(user.id, data)).id, cycle.id);
  await assert.rejects(applyCycleRoutines(user.id, cycle.id), /sudah memiliki target/);
  assert.deepEqual(await detail(), before);
});
