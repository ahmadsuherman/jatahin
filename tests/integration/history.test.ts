import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../../src/server/db";
import { historyReport } from "../../src/server/queries/history";
import { parseDay } from "../../src/lib/calendar";

const url = process.env.DATABASE_URL;
if (!url || new URL(url).pathname !== "/jatahku_test")
  throw new Error("Gunakan database terpisah bernama jatahku_test.");
const prefix = `history-report-test-${randomUUID()}`;
let owner: string, other: string, first: string, second: string, foreign: string;

before(async () => {
  owner = (await db.user.create({ data: { googleSubject: `${prefix}-owner`, email: "history@example.invalid" } })).id;
  other = (await db.user.create({ data: { googleSubject: `${prefix}-other`, email: "other@example.invalid" } })).id;
  const template = await db.planTemplate.create({ data: { userId: owner, name: "Sarapan", plannedAmount: 15000, activeDaysMask: 127 } });
  const createPeriod = (userId: string, startsOn: string, endsOn: string, depositAmount: number) => db.cycle.create({
    data: { userId, startsOn: parseDay(startsOn), endsOn: parseDay(endsOn), depositAmount, paydaySnapshot: 1, requestKey: randomUUID() },
  });
  first = (await createPeriod(owner, "2026-08-01", "2026-09-01", 500000)).id;
  second = (await createPeriod(owner, "2026-09-01", "2026-10-01", 300000)).id;
  foreign = (await createPeriod(other, "2026-09-01", "2026-10-01", 2000000000)).id;
  await db.dailyTarget.createMany({ data: [
    { cycleId: first, templateId: template.id, targetOn: parseDay("2026-08-01"), name: "Aktual berbeda", plannedAmount: 15000, actualAmount: 18000, paidAt: new Date() },
    { cycleId: first, templateId: template.id, targetOn: parseDay("2026-08-02"), name: "Gratis", plannedAmount: 15000, actualAmount: 0, paidAt: new Date() },
    { cycleId: first, templateId: template.id, targetOn: parseDay("2026-08-03"), name: "Belum dibayar", plannedAmount: 15000 },
    { cycleId: second, templateId: template.id, targetOn: parseDay("2026-09-01"), name: "Belum dibayar", plannedAmount: 15000 },
  ] });
  await db.extraExpense.createMany({ data: [
    { cycleId: first, spentOn: parseDay("2026-08-01"), name: "Transportasi", amount: 7000, requestKey: randomUUID() },
    { cycleId: second, spentOn: parseDay("2026-09-01"), name: "Belanja", amount: 400000, requestKey: randomUUID() },
    { cycleId: foreign, spentOn: parseDay("2026-09-01"), name: "Milik orang lain", amount: 1900000000, requestKey: randomUUID() },
  ] });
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

test("laporan hanya menghitung nominal aktual yang sudah dibayar dan pengeluaran tambahan", async () => {
  const report = await historyReport(owner, [first]);
  assert.equal(report.income, 500000);
  assert.equal(report.routineExpenses, 18000);
  assert.equal(report.extraExpenses, 7000);
  assert.equal(report.expenses, 25000);
  assert.equal(report.balance, 475000);
});

test("gabungan dan semua periode menghasilkan total sama tanpa data akun lain", async () => {
  const all = await historyReport(owner);
  const selected = await historyReport(owner, [second, first]);
  assert.deepEqual(all, selected);
  assert.deepEqual(all.periods.map((period) => period.id), [first, second]);
  assert.equal(all.income, 800000);
  assert.equal(all.expenses, 425000);
  assert.equal(all.balance, 375000);
  assert.equal(all.periods[1].balance, -100000);
});

test("ID periode asing, tidak ditemukan, atau pilihan kosong tidak membocorkan data", async () => {
  assert.equal((await historyReport(owner, [foreign])).periods.length, 0);
  assert.equal((await historyReport(owner, ["notfound"])).periods.length, 0);
  assert.equal((await historyReport(owner, [])).income, 0);
  assert.deepEqual((await historyReport(owner, [first, foreign])).periods.map((period) => period.id), [first]);
  assert.equal((await historyReport(other)).periods.length, 1);
});
