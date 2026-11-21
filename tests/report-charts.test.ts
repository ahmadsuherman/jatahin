import assert from "node:assert/strict";
import { test } from "node:test";
import { dailyPace, niceScale, periodBars } from "../src/domain/report-charts";

test("skala sumbu memakai kelipatan bulat", () => {
  assert.deepEqual(niceScale(3_200_000), { max: 4_000_000, ticks: [0, 1_000_000, 2_000_000, 3_000_000, 4_000_000] });
  assert.deepEqual(niceScale(950_000).max, 1_000_000);
  assert.deepEqual(niceScale(0), { max: 4, ticks: [0, 1, 2, 3, 4] });
});

test("batang per periode menumpuk rutin dan tambahan serta menandai yang lewat jatah", () => {
  const { bars, scale } = periodBars([
    { id: "a", startsOn: "2026-09-01", income: 3_000_000, routineExpenses: 2_100_000, extraExpenses: 600_000 },
    { id: "b", startsOn: "2026-10-01", income: 3_000_000, routineExpenses: 2_600_000, extraExpenses: 900_000 },
  ]);
  assert.deepEqual(bars.map((bar) => [bar.total, bar.over]), [[2_700_000, false], [3_500_000, true]]);
  assert.equal(scale.max, 4_000_000);
});

test("laju harian menjumlahkan per tanggal dan berhenti di hari ini", () => {
  const pace = dailyPace({
    startsOn: "2026-10-01",
    endsOn: "2026-10-05",
    today: "2026-10-03",
    depositAmount: 400_000,
    targets: [
      { targetOn: "2026-10-01", actualAmount: 50_000, paidAt: new Date() },
      { targetOn: "2026-10-02", actualAmount: null, paidAt: null },
      { targetOn: "2026-10-03", actualAmount: 120_000, paidAt: new Date() },
    ],
    extras: [{ spentOn: "2026-10-02", amount: 80_000 }],
  });
  assert.deepEqual(pace.days, [
    { day: "2026-10-01", spent: 50_000, ideal: 100_000 },
    { day: "2026-10-02", spent: 130_000, ideal: 200_000 },
    { day: "2026-10-03", spent: 250_000, ideal: 300_000 },
    { day: "2026-10-04", spent: null, ideal: 400_000 },
  ]);
  assert.equal(pace.ahead, false);
  assert.equal(pace.latest?.day, "2026-10-03");
});

test("laju harian menandai belanja lebih cepat dari jatah", () => {
  const pace = dailyPace({
    startsOn: "2026-10-01", endsOn: "2026-10-11", today: "2026-10-02", depositAmount: 1_000_000,
    targets: [], extras: [{ spentOn: "2026-10-01", amount: 300_000 }],
  });
  assert.equal(pace.ahead, true);
});
