import { test } from "node:test";
import assert from "node:assert/strict";
import { selectedDay, weekStrip } from "../src/domain/week-strip";

const period = { today: "2026-12-30", startsOn: "2026-12-16", endsOn: "2027-01-15" };

test("strip minggu dimulai Senin dan memberi status tiap hari", () => {
  const { days } = weekStrip({
    ...period,
    selected: "2026-12-30",
    targets: [
      { date: "2026-12-28", paid: true },
      { date: "2026-12-29", paid: true },
      { date: "2026-12-29", paid: false },
      { date: "2026-12-30", paid: false },
      { date: "2027-01-01", paid: false },
    ],
  });
  assert.equal(days[0].date, "2026-12-28");
  assert.equal(days[6].date, "2027-01-03");
  assert.deepEqual(days.map((day) => day.status), ["done", "missed", "open", "empty", "open", "empty", "empty"]);
  assert.deepEqual([days[1].paid, days[1].total], [1, 2]);
});

test("Minggu masih termasuk minggu yang dimulai Senin sebelumnya", () => {
  assert.equal(weekStrip({ ...period, selected: "2027-01-03", targets: [] }).days[0].date, "2026-12-28");
});

test("perpindahan minggu berhenti di batas periode", () => {
  const first = weekStrip({ ...period, selected: "2026-12-17", targets: [] });
  assert.equal(first.previous, null);
  assert.equal(first.next, "2026-12-24");
  assert.deepEqual(first.days.slice(0, 3).map((day) => day.status), ["outside", "outside", "empty"]);
  assert.equal(weekStrip({ ...period, selected: "2026-12-22", targets: [] }).previous, "2026-12-16");
  assert.equal(weekStrip({ ...period, selected: "2027-01-10", targets: [] }).next, "2027-01-14");
  assert.equal(weekStrip({ ...period, selected: "2027-01-14", targets: [] }).next, null);
});

test("tanggal dari URL yang tidak sah kembali ke hari ini", () => {
  assert.equal(selectedDay("2026-12-20", period), "2026-12-20");
  for (const value of [undefined, ["2026-12-20"], "2026-12-15", "2027-01-15", "2026-12-32", "2026-12-20x", "abc"])
    assert.equal(selectedDay(value, period), period.today);
});
