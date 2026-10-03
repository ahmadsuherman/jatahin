import assert from "node:assert/strict";
import { test } from "node:test";
import {
  deleteMoneySeparator,
  formatMoneyInput,
  moneyCaret,
  parseMoneyInput,
} from "../src/lib/money-input";

test("nominal lima juta ditampilkan dengan pemisah dan dikirim tanpa pemisah", () => {
  assert.equal(formatMoneyInput("5000000"), "5.000.000");
  assert.equal(parseMoneyInput("5.000.000"), "5000000");
  assert.equal(formatMoneyInput("2147483647"), "2.147.483.647");
});

test("kosong, nol, dan nol di depan tetap punya nilai yang jelas", () => {
  assert.equal(parseMoneyInput(""), "");
  assert.equal(parseMoneyInput("0"), "0");
  assert.equal(parseMoneyInput("0005000"), "5000");
  assert.equal(formatMoneyInput(""), "");
});

test("input negatif, pecahan koma, dan notasi eksponen tidak diubah menjadi nominal lain", () => {
  for (const value of ["-5000", "5,50", "1e6", "Rp 5000", "500 000"])
    assert.equal(parseMoneyInput(value), null);
});

test("kursor mengikuti digit ketika pemisah berubah saat mengedit", () => {
  assert.equal(moneyCaret("50.000.000", 2), 2);
  assert.equal(moneyCaret("5.000.000", 4), 5);
  assert.equal(moneyCaret("500", 0), 0);
});

test("backspace dan delete di sekitar titik menghapus digit tanpa menjebak kursor", () => {
  assert.deepEqual(deleteMoneySeparator("5.000.000", 2, "Backspace"), {
    digits: "0",
    caret: 0,
  });
  assert.deepEqual(deleteMoneySeparator("5.000.000", 1, "Delete"), {
    digits: "500000",
    caret: 1,
  });
  assert.deepEqual(deleteMoneySeparator("15.000", 3, "Backspace"), {
    digits: "1000",
    caret: 1,
  });
  assert.equal(deleteMoneySeparator("15.000", 1, "Backspace"), null);
});
