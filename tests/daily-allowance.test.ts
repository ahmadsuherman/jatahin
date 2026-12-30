import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateDailyAllowance } from "../src/domain/daily-allowance";

test("kalkulator halaman utama memakai rumus jatah aman", () => {
  assert.deepEqual(calculateDailyAllowance({ deposit: 1_500_000, days: 30, routine: 35_000 }), { reserved: 1_050_000, perDay: 15_000 });
  assert.equal(calculateDailyAllowance({ deposit: 100_000, days: 7, routine: 0 }).perDay, 14_285);
  assert.equal(calculateDailyAllowance({ deposit: 100_000, days: 30, routine: 50_000 }).perDay, -46_667);
});
