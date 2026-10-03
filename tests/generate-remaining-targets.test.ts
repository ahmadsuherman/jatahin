import { test } from "node:test";
import assert from "node:assert/strict";
import { generateRemainingTargets } from "../src/domain/generate-remaining-targets";
import { applyRoutinesSchema } from "../src/features/cycles/apply-routines-schema";

const breakfast = {
  id: "breakfast", name: "Sarapan", plannedAmount: 15000,
  activeDaysMask: 127, sortOrder: 0,
};

test("penerapan cycle kosong tidak menambah tanggal lampau atau akhir cycle", () => {
  const targets = generateRemainingTargets("2026-10-01", "2026-10-06", "2026-10-03", [breakfast]);
  assert.deepEqual(targets.map((target) => target.targetOn.toISOString().slice(0, 10)), ["2026-10-03", "2026-10-04", "2026-10-05"]);
});

test("beberapa rutinitas mengikuti hari aktif dan snapshot saat diterapkan", () => {
  const lunch = { ...breakfast, id: "lunch", name: "Makan siang", plannedAmount: 25000, activeDaysMask: 31, sortOrder: 2 };
  const targets = generateRemainingTargets("2026-10-01", "2026-10-06", "2026-10-03", [breakfast, lunch]);
  lunch.plannedAmount = 30000;
  assert.equal(targets.length, 4);
  const lunchTarget = targets.find((target) => target.templateId === "lunch");
  assert.equal(lunchTarget?.plannedAmount, 25000);
  assert.equal(lunchTarget?.sortOrder, 2);
  assert.equal(lunchTarget?.targetOn.toISOString().slice(0, 10), "2026-10-05");
});

test("hari libur dan rutinitas yang tidak jatuh di sisa cycle menghasilkan nol target", () => {
  assert.deepEqual(generateRemainingTargets("2026-10-01", "2026-10-05", "2026-10-03", [{ ...breakfast, activeDaysMask: 31 }]), []);
  assert.deepEqual(generateRemainingTargets("2026-10-01", "2026-10-05", "2026-10-03", []), []);
});

test("cycle belum mulai, selesai, terlalu panjang, dan tanggal tidak valid ditolak", () => {
  for (const [start, end, today] of [
    ["2026-10-04", "2026-10-05", "2026-10-03"],
    ["2026-10-01", "2026-10-03", "2026-10-03"],
    ["2026-01-01", "2026-10-05", "2026-10-03"],
    ["2026-10-01", "2026-10-05", "2026-02-30"],
  ]) assert.throws(() => generateRemainingTargets(start, end, today, [breakfast]));
});

test("aksi penerapan menolak ID kosong dan upaya menyisipkan identitas akun", () => {
  assert.equal(applyRoutinesSchema.safeParse({ cycleId: "cycle123" }).success, true);
  assert.equal(applyRoutinesSchema.safeParse({ cycleId: "" }).success, false);
  assert.equal(applyRoutinesSchema.safeParse({ cycleId: "cycle123", userId: "other" }).success, false);
});
