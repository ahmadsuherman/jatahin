import { test } from "node:test";
import assert from "node:assert/strict";
import { expenseSuggestions, pressAmountKey, safePerDayAfter } from "../src/domain/expense-draft";

test("pratinjau jatah aman mengikuti rumus saldo dibagi hari tersisa", () => {
  assert.equal(safePerDayAfter(1_000_000, 10, 0), 100_000);
  assert.equal(safePerDayAfter(1_000_000, 10, 50_001), 94_999);
  assert.equal(safePerDayAfter(100_000, 10, 200_000), -10_000);
  assert.equal(safePerDayAfter(100_000, 0, 1), null);
});

test("papan angka tidak menghasilkan nol di depan atau nominal di luar batas", () => {
  assert.equal(["1", "5", "000"].reduce(pressAmountKey, ""), "15000");
  assert.equal(pressAmountKey("", "0"), "");
  assert.equal(pressAmountKey("", "000"), "");
  assert.equal(pressAmountKey("15000", "hapus"), "1500");
  assert.equal(pressAmountKey("", "hapus"), "");
  assert.equal(pressAmountKey("2147483", "000"), "2147483000");
  assert.equal(pressAmountKey("2147483647", "0"), "2147483647");
});

test("saran nama digabung tanpa membedakan huruf besar dan memakai nominal terakhir", () => {
  const expenses = [
    { name: "Parkir", amount: 2_000 },
    { name: "kopi ", amount: 20_000 },
    { name: "Kopi", amount: 18_000 },
    { name: "Bensin", amount: 30_000 },
  ];
  assert.deepEqual(expenseSuggestions(expenses, 2), [{ name: "kopi", amount: 20_000 }, { name: "Parkir", amount: 2_000 }]);
  assert.deepEqual(expenseSuggestions([]), []);
});
