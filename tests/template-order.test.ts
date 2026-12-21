import { test } from "node:test";
import assert from "node:assert/strict";
import { reorderTemplatesSchema, templateSchema } from "../src/features/templates/schema";

test("permintaan urutan hanya menerima daftar ID unik tanpa field kepemilikan tambahan", () => {
  const ids = ["expense1", "expense2"];
  assert.deepEqual(reorderTemplatesSchema.parse({ ids }), { ids });
  for (const invalid of [
    { ids: [] }, { ids: ["expense1", "expense1"] }, { ids: ["../other"] },
    { ids: [null] }, { ids, userId: "other" },
    { ids: Array.from({ length: 101 }, (_, index) => `expense${index}`) },
  ]) assert.equal(reorderTemplatesSchema.safeParse(invalid).success, false);
});

test("pengeluaran rutin memvalidasi rupiah dan pilihan hari tanpa meminta nomor urutan", () => {
  const input = { name: "Sarapan", plannedAmount: "15000", days: ["1", "2", "4", "8", "16"] };
  assert.equal(templateSchema.parse(input).plannedAmount, 15000);
  for (const invalid of [
    { ...input, plannedAmount: "15.000" }, { ...input, plannedAmount: "-1" },
    { ...input, days: [] }, { ...input, days: ["1", "1"] }, { ...input, days: ["128"] },
  ]) assert.equal(templateSchema.safeParse(invalid).success, false);
});

test("jadwal tanggal tiap bulan memerlukan tanggal 1–31 yang unik", () => {
  const input = { name: "Listrik", plannedAmount: "300000", schedule: "monthly", monthDays: ["15"] };
  const parsed = templateSchema.parse(input);
  assert.deepEqual(parsed.monthDays, ["15"]);
  assert.equal(parsed.applyToCycle, undefined);
  assert.equal(templateSchema.parse({ ...input, applyToCycle: "on" }).applyToCycle, "on");
  for (const invalid of [
    { ...input, monthDays: [] }, { ...input, monthDays: ["0"] }, { ...input, monthDays: ["32"] },
    { ...input, monthDays: ["15", "15"] }, { ...input, schedule: "yearly" }, { ...input, applyToCycle: "yes" },
  ]) assert.equal(templateSchema.safeParse(invalid).success, false);
  // Jadwal mingguan tetap memerlukan hari meski tanggal terisi.
  assert.equal(templateSchema.safeParse({ ...input, schedule: "weekly" }).success, false);
});
