import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateBudget } from "../src/domain/calculate-budget";
const input = {
  depositAmount: 500000,
  startsOn: "2026-10-02",
  endsOn: "2026-10-12",
  today: "2026-10-02",
  targets: [],
  extras: [],
};
test("pembayaran aktual, extras, dan target belum dibayar", () => {
  const result = calculateBudget({
    ...input,
    targets: [
      { plannedAmount: 25000, actualAmount: 30000, paidAt: new Date() },
      { plannedAmount: 150000, actualAmount: null, paidAt: null },
    ],
    extras: [{ amount: 20000 }],
  });
  assert.equal(result.balance, 450000);
  assert.equal(result.remainingTarget, 150000);
  assert.equal(result.safePerDay, 30000);
  assert.equal(result.planned, 175000);
});
test("target tertunggak tetap dicadangkan; hari ini termasuk", () => {
  const result = calculateBudget({
    ...input,
    today: "2026-10-11",
    targets: [{ plannedAmount: 15000, actualAmount: null, paidAt: null }],
  });
  assert.equal(result.remainingDays, 1);
  assert.equal(result.safePerDay, 485000);
});
test("cycle selesai tidak membagi dengan nol", () => {
  assert.equal(
    calculateBudget({ ...input, today: "2026-10-12" }).safePerDay,
    null,
  );
  assert.equal(
    calculateBudget({ ...input, today: "2026-10-13" }).remainingDays,
    0,
  );
});
test("defisit negatif dan pembulatan konservatif", () => {
  assert.equal(
    calculateBudget({ ...input, depositAmount: 0, extras: [{ amount: 11 }] })
      .safePerDay,
    -2,
  );
  assert.equal(calculateBudget({ ...input, depositAmount: 19 }).safePerDay, 1);
});
test("Rp0 yang sudah dibayar bukan target tersisa", () => {
  const result = calculateBudget({
    ...input,
    targets: [{ plannedAmount: 15000, actualAmount: 0, paidAt: new Date() }],
  });
  assert.equal(result.remainingTarget, 0);
  assert.equal(result.completed, 1);
});
test("input invalid dan overflow ditolak", () => {
  assert.throws(() => calculateBudget({ ...input, extras: [{ amount: -1 }] }));
  assert.throws(() =>
    calculateBudget({
      ...input,
      extras: [{ amount: Number.MAX_SAFE_INTEGER }, { amount: 1 }],
    }),
  );
  assert.throws(() =>
    calculateBudget({
      ...input,
      targets: [{ plannedAmount: 100, actualAmount: null, paidAt: new Date() }],
    }),
  );
});

test("gabungan pengeluaran dan cadangan tetap safe integer", () => {
  assert.throws(() =>
    calculateBudget({
      ...input,
      targets: [
        {
          plannedAmount: Number.MAX_SAFE_INTEGER,
          actualAmount: null,
          paidAt: null,
        },
      ],
      extras: [{ amount: 1 }],
    }),
  );
});
