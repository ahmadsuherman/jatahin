import { test } from "node:test";
import assert from "node:assert/strict";
import { generateCycleTargets } from "../src/domain/generate-cycle-targets";
import { calculateBudget } from "../src/domain/calculate-budget";

const breakfast = { id: "breakfast", name: "Sarapan", plannedAmount: 15000, activeDaysMask: 127, sortOrder: 0 };

test("tanggal mulai 1 Oktober tetap menjadi awal target ketika hari ini 8 Oktober", () => {
  const targets = generateCycleTargets("2026-10-01", "2026-10-11", "2026-10-08", [breakfast]);
  assert.deepEqual(targets.map((target) => target.targetOn.toISOString().slice(0, 10)),
    Array.from({ length: 10 }, (_, index) => `2026-10-${String(index + 1).padStart(2, "0")}`));
  assert.equal(targets.reduce((sum, target) => sum + target.plannedAmount, 0), 150000);
});

test("periode hari ini mengikuti hari aktif dan mempertahankan snapshot", () => {
  const template = { ...breakfast, activeDaysMask: 31 };
  const targets = generateCycleTargets("2026-10-08", "2026-10-12", "2026-10-08", [template]);
  template.plannedAmount = 25000;
  assert.deepEqual(targets.map((target) => target.targetOn.toISOString().slice(0, 10)), ["2026-10-08", "2026-10-09"]);
  assert.equal(targets[0].plannedAmount, 15000);
});

test("periode yang seluruhnya sudah lewat tetap memiliki target dari awal sampai sebelum akhir", () => {
  const targets = generateCycleTargets("2026-10-01", "2026-10-08", "2026-10-08", [breakfast]);
  assert.equal(targets.length, 7);
  assert.equal(targets[0].targetOn.toISOString().slice(0, 10), "2026-10-01");
  assert.equal(targets.at(-1)?.targetOn.toISOString().slice(0, 10), "2026-10-07");
  assert.equal(generateCycleTargets("2026-10-01", "2026-10-05", "2026-10-08", [breakfast]).length, 4);
  assert.deepEqual(generateCycleTargets("2026-10-01", "2026-10-05", "2026-10-08", []), []);
});

test("tanggal mulai masa depan, tanggal invalid, serta periode di luar 1–62 hari ditolak", () => {
  for (const [start, end, today] of [
    ["2026-10-09", "2026-10-11", "2026-10-08"],
    ["2026-10-08", "2026-10-08", "2026-10-08"],
    ["2026-01-01", "2026-10-09", "2026-10-08"],
    ["2026-10-01", "2026-10-09", "2026-02-30"],
  ]) assert.throws(() => generateCycleTargets(start, end, today, [breakfast]));
});

test("jatah aman menyisihkan target lampau yang belum dicentang tanpa mengurangi saldo", () => {
  const targets = generateCycleTargets("2026-10-01", "2026-10-11", "2026-10-08", [breakfast])
    .map((target) => ({ ...target, actualAmount: null, paidAt: null }));
  const input = { depositAmount: 120000, startsOn: "2026-10-01", endsOn: "2026-10-11", today: "2026-10-08", targets, extras: [] };
  const budget = calculateBudget(input);
  assert.equal(budget.spent, 0);
  assert.equal(budget.balance, 120000);
  assert.equal(budget.remainingTarget, 150000);
  assert.equal(budget.remainingDays, 3);
  assert.equal(budget.safePerDay, -10000);
  const recorded = calculateBudget({ ...input, extras: [{ amount: 30000 }] });
  assert.equal(recorded.balance, 90000);
  assert.equal(recorded.safePerDay, -20000);
});

test("mencatat pembayaran lampau mengurangi saldo aktual dan melepaskan anggarannya sekali", () => {
  const targets = generateCycleTargets("2026-10-01", "2026-10-11", "2026-10-08", [breakfast])
    .map((target, index) => ({ ...target, actualAmount: index === 0 ? 17000 : null, paidAt: index === 0 ? new Date("2026-10-08T03:00:00Z") : null }));
  const budget = calculateBudget({ depositAmount: 200000, startsOn: "2026-10-01", endsOn: "2026-10-11", today: "2026-10-08", targets, extras: [] });
  assert.equal(budget.balance, 183000);
  assert.equal(budget.remainingTarget, 135000);
  assert.equal(budget.remainingDays, 3);
  assert.equal(budget.safePerDay, 16000);
});
