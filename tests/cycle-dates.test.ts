import { test } from "node:test";
import assert from "node:assert/strict";
import { nextPayday, cycleDayCount } from "../src/domain/cycle-dates";
import { todayKey, parseDay } from "../src/lib/calendar";
test("gajian di bulan ini atau bulan berikutnya", () => {
  assert.equal(nextPayday("2026-10-02", 25), "2026-10-25");
  assert.equal(nextPayday("2026-10-25", 25), "2026-11-25");
});
test("tanggal 31 mengikuti akhir bulan dan tahun kabisat", () => {
  assert.equal(nextPayday("2026-01-31", 31), "2026-02-28");
  assert.equal(nextPayday("2024-01-31", 31), "2024-02-29");
  assert.equal(nextPayday("2026-12-31", 31), "2027-01-31");
  assert.equal(cycleDayCount("2024-02-28", "2024-03-01"), 2);
});
test("tanggal mustahil dan payday salah ditolak", () => {
  assert.throws(() => parseDay("2026-02-30"));
  assert.throws(() => nextPayday("2026-10-02", 32));
});
test("pergantian hari mengikuti Jakarta", () => {
  assert.equal(todayKey(new Date("2026-10-02T16:59:59Z")), "2026-10-02");
  assert.equal(todayKey(new Date("2026-10-02T17:00:00Z")), "2026-10-03");
});
