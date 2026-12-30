import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPeriodCalendar } from "../src/domain/period-calendar";

const paidAt = new Date();
const calendar = buildPeriodCalendar({
  startsOn: "2026-09-29",
  endsOn: "2026-10-04",
  today: "2026-10-02",
  targets: [
    { id: "t1", name: "Sarapan", targetOn: "2026-09-29", plannedAmount: 15_000, actualAmount: 15_000, paidAt },
    { id: "t2", name: "Bensin", targetOn: "2026-09-29", plannedAmount: 20_000, actualAmount: 25_000, paidAt },
    { id: "t3", name: "Sarapan", targetOn: "2026-10-01", plannedAmount: 15_000, actualAmount: null, paidAt: null },
    { id: "t4", name: "Sarapan", targetOn: "2026-10-02", plannedAmount: 15_000, actualAmount: 10_000, paidAt },
  ],
  extras: [{ id: "e1", name: "Servis kacamata", spentOn: "2026-10-01", amount: 160_000 }],
});

test("kalender periode dipecah per bulan dengan Senin sebagai awal minggu", () => {
  assert.deepEqual(
    calendar.months.map((month) => [month.month, month.leading, month.days.map((day) => day.day.slice(8))]),
    [["2026-09", 1, ["29", "30"]], ["2026-10", 3, ["01", "02", "03"]]],
  );
  assert.equal(calendar.spent, 210_000);
});

test("setiap hari membawa total, status, dan intensitas relatif", () => {
  const [sep29, , oct1, oct2, oct3] = calendar.months.flatMap((month) => month.days);
  assert.equal(sep29.total, 40_000);
  assert.equal(sep29.allPaid, true);
  assert.equal(sep29.overPlan, true);
  assert.equal(oct1.total, 160_000);
  assert.equal(oct1.allPaid, false);
  assert.equal(oct1.intensity, 4);
  assert.equal(sep29.intensity, 1);
  assert.equal(oct2.overPlan, false);
  assert.equal(oct3.future, true);
  assert.equal(oct3.intensity, 0);
  assert.deepEqual(oct1.items.map((item) => [item.kind, item.name, item.amount, item.paid]), [
    ["rutin", "Sarapan", 15_000, false],
    ["tambahan", "Servis kacamata", 160_000, true],
  ]);
});

test("setoran tabungan tampil di harinya tanpa menambah total pengeluaran", () => {
  const withSavings = buildPeriodCalendar({
    startsOn: "2026-10-01", endsOn: "2026-10-03", today: "2026-10-02", targets: [],
    extras: [{ id: "e1", name: "Jajan", spentOn: "2026-10-01", amount: 20_000 }],
    savings: [
      { id: "s1", href: "/tabungan/g1", goalName: "Laptop", savedOn: "2026-10-01", amount: 25_000 },
      { id: "s2", href: "/tabungan/g1", goalName: "Laptop", savedOn: "2026-10-02", amount: -10_000 },
    ],
  });
  const [oct1, oct2] = withSavings.months[0].days;
  assert.equal(oct1.total, 20_000);
  assert.equal(oct1.saved, 25_000);
  assert.equal(withSavings.spent, 20_000);
  assert.deepEqual(oct1.items.at(-1), {
    id: "s1", kind: "tabungan", href: "/tabungan/g1", name: "Nabung Laptop", amount: 25_000, planned: null, paid: true,
  });
  assert.equal(oct2.items[0].name, "Tarik dari Laptop");
  assert.equal(oct2.saved, -10_000);
});
