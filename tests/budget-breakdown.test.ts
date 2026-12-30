import { test } from "node:test";
import assert from "node:assert/strict";
import { budgetBreakdown } from "../src/domain/budget-breakdown";

const budget = { paid: 200_000, extra: 100_000, saved: 50_000, remainingTarget: 300_000, reserved: 150_000, balance: 650_000 };

test("semua bagian menjumlah kembali ke jatah periode", () => {
  const parts = budgetBreakdown(budget);
  assert.equal(parts.reduce((sum, part) => sum + part.amount, 0), 1_000_000);
  assert.equal(parts.find((part) => part.id === "free")?.amount, 200_000);
  assert.ok(Math.abs(parts.reduce((sum, part) => sum + part.share, 0) - 1) < 1e-9);
  assert.equal(parts[0].share, 0.2);
});

test("kekurangan dan penarikan tabungan tidak menjadi lebar negatif", () => {
  const parts = budgetBreakdown({ ...budget, saved: -50_000, balance: 100_000 });
  assert.equal(parts.find((part) => part.id === "free")?.amount, -350_000);
  assert.ok(parts.every((part) => part.share >= 0 && part.share <= 1));
  assert.ok(Math.abs(parts.reduce((sum, part) => sum + part.share, 0) - 1) < 1e-9);
});

test("periode tanpa nominal tidak membagi dengan nol", () => {
  const empty = budgetBreakdown({ paid: 0, extra: 0, saved: 0, remainingTarget: 0, reserved: 0, balance: 0 });
  assert.ok(empty.every((part) => part.share === 0));
});
