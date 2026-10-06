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
