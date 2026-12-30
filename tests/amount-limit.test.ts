import assert from "node:assert/strict";
import { test } from "node:test";
import { createCycleSchema } from "../src/features/cycles/schema";
import { expenseSchema } from "../src/features/expenses/schema";
import { createGoalSchema, depositSchema, updateDepositSchema, updateGoalSchema } from "../src/features/savings/schema";
import { targetSchema } from "../src/features/targets/schema";
import { templateSchema } from "../src/features/templates/schema";
import { amountSchema } from "../src/lib/validation";

const uuid = "7aba86b2-b9c4-481f-aa2e-f60f70d89baf";
const goal = { requestKey: uuid, name: "Laptop", targetAmount: "2147483647", initialAmount: "0", mode: "durasi", durationAmount: "3", durationUnit: "bulan" };

// Setiap formulir yang menyimpan nominal: [nama, skema, isian sah, kolom nominal].
const forms = [
  ["jatah periode", createCycleSchema, { startsOn: "2026-12-01", endsOn: "2026-12-31", requestKey: uuid, confirmed: "yes" }, "depositAmount"],
  ["pengeluaran tambahan", expenseSchema, { cycleId: "a", requestKey: uuid, spentOn: "2026-12-01", name: "Kopi", note: "" }, "amount"],
  ["pengeluaran rutin", templateSchema, { name: "Makan", days: ["1"] }, "plannedAmount"],
  ["nominal aktual", targetSchema, { id: "a", version: "0", operation: "pay" }, "actualAmount"],
  ["target tabungan", createGoalSchema, goal, "targetAmount"],
  ["ubah target tabungan", updateGoalSchema, { id: "a", version: "0", name: "Laptop", targetOn: "2027-01-01" }, "targetAmount"],
  ["setoran", depositSchema, { goalId: "a", requestKey: uuid, kind: "setor", savedOn: "2026-12-01" }, "amount"],
  ["ubah setoran", updateDepositSchema, { id: "a", previousAmount: "1" }, "amount"],
] as const;

for (const [name, schema, input, field] of forms) {
  test(`nominal ${name} mengikuti batas kolom database`, () => {
    const parse = (value: string) => schema.safeParse({ ...input, [field]: value });
    assert.equal(parse("2147483647").success, true);
    for (const value of ["2147483648", "9".repeat(400), "-1", "1.5", "1e9", "", " 5", "abc"])
      assert.equal(parse(value).success, false, value.slice(0, 20));
  });
}

test("dana awal tabungan juga dibatasi dan pesannya jelas", () => {
  assert.equal(createGoalSchema.safeParse({ ...goal, initialAmount: "2147483648" }).success, false);
  assert.equal(amountSchema.safeParse("2147483648").error?.issues[0]?.message, "Nominal terlalu besar. Maksimal Rp2.147.483.647.");
});
