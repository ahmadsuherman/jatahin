import { test } from "node:test";
import assert from "node:assert/strict";
import { generateDailyTargets } from "../src/domain/generate-daily-targets";
const template = {
  id: "breakfast",
  name: "Sarapan",
  plannedAmount: 15000,
  activeDaysMask: 127,
  sortOrder: 0,
};
test("satu target per hari dan akhir eksklusif", () => {
  const result = generateDailyTargets("2026-10-02", "2026-10-05", [template]);
  assert.deepEqual(
    result.map((target) => target.targetOn.toISOString().slice(0, 10)),
    ["2026-10-02", "2026-10-03", "2026-10-04"],
  );
  assert.equal(
    new Set(
      result.map(
        (target) => `${target.templateId}:${target.targetOn.toISOString()}`,
      ),
    ).size,
    3,
  );
});
test("hari aktif Senin–Jumat dan Minggu", () => {
  const result = generateDailyTargets("2026-10-02", "2026-10-06", [
    { ...template, activeDaysMask: 31 },
    { ...template, id: "sunday", activeDaysMask: 64 },
  ]);
  assert.deepEqual(
    result.map((target) => [
      target.templateId,
      target.targetOn.toISOString().slice(0, 10),
    ]),
    [
      ["breakfast", "2026-10-02"],
      ["sunday", "2026-10-04"],
      ["breakfast", "2026-10-05"],
    ],
  );
});
test("snapshot, lintas bulan, dan leap day", () => {
  const source = { ...template };
  const result = generateDailyTargets("2024-02-28", "2024-03-02", [source]);
  source.name = "Diubah";
  source.plannedAmount = 30000;
  assert.equal(result.length, 3);
  assert.equal(result[1].targetOn.toISOString().slice(0, 10), "2024-02-29");
  assert.equal(result[0].name, "Sarapan");
  assert.equal(result[0].plannedAmount, 15000);
});
test("tanpa template diperbolehkan; input invalid ditolak", () => {
  assert.deepEqual(generateDailyTargets("2026-10-02", "2026-10-03", []), []);
  assert.throws(() =>
    generateDailyTargets("2026-10-02", "2026-10-02", [template]),
  );
  assert.throws(() =>
    generateDailyTargets("2026-10-02", "2026-10-03", [template, template]),
  );
  assert.throws(() =>
    generateDailyTargets("2026-10-02", "2026-10-03", [
      { ...template, activeDaysMask: 0 },
    ]),
  );
});
