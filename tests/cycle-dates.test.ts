import { test } from "node:test";
import assert from "node:assert/strict";
import { cycleDayCount } from "../src/domain/cycle-dates";
import { todayKey, parseDay } from "../src/lib/calendar";
test("periode mingguan, lintas bulan, dan tahun kabisat", () => {
  assert.equal(cycleDayCount("2026-10-02", "2026-10-09"), 7);
  assert.equal(cycleDayCount("2026-12-31", "2027-01-02"), 2);
  assert.equal(cycleDayCount("2024-02-28", "2024-03-01"), 2);
});
test("tanggal mustahil ditolak", () => {
  assert.throws(() => parseDay("2026-02-30"));
  assert.throws(() => cycleDayCount("2026-10-02", "2026-11-31"));
});
test("pergantian hari mengikuti Jakarta", () => {
  assert.equal(todayKey(new Date("2026-10-02T16:59:59Z")), "2026-10-02");
  assert.equal(todayKey(new Date("2026-10-02T17:00:00Z")), "2026-10-03");
});
