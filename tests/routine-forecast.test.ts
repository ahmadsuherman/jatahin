import assert from "node:assert/strict";
import { test } from "node:test";
import { routineForecast } from "../src/domain/routine-forecast";

test("perkiraan menghitung jadwal mingguan dan tanggal bulanan", () => {
  const breakfast = { plannedAmount: 15000, activeDaysMask: 31, monthDaysMask: 0 };
  const power = { plannedAmount: 300000, activeDaysMask: 0, monthDaysMask: 2 ** 14 };
  // Kamis, 1 Januari 2026: 22 hari kerja sampai 30 Januari.
  const { week, total } = routineForecast([breakfast, power], "2026-01-01");
  assert.equal(total, 22 * 15000 + 300000);
  assert.deepEqual(week.map((day) => day.total), [15000, 15000, 0, 0, 15000, 15000, 15000]);
  assert.equal(week[0].date, "2026-01-01");
  assert.equal(week[6].date, "2026-01-07");
});

test("perkiraan memindahkan tanggal 31 ke akhir bulan pendek", () => {
  const rent = { plannedAmount: 1000, activeDaysMask: 0, monthDaysMask: 2 ** 30 };
  const { week, total } = routineForecast([rent], "2026-02-26");
  assert.deepEqual(week.map((day) => day.count), [0, 0, 1, 0, 0, 0, 0]);
  assert.equal(total, 1000);
  assert.equal(routineForecast([], "2026-02-26").total, 0);
});
