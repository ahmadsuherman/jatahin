import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateKikiState } from "../src/domain/kiki-state";

const paidAt = new Date("2026-10-03T00:00:00Z");

test("Kiki kekenyangan hanya ketika aktual melewati total target hari itu", () => {
  const target = { plannedAmount: 15000, actualAmount: 15000, paidAt };
  assert.deepEqual(calculateKikiState([target], []), {
    planned: 15000,
    spent: 15000,
    overTarget: false,
  });
  assert.equal(
    calculateKikiState([{ ...target, actualAmount: 15001 }], []).overTarget,
    true,
  );
});

test("tambahan dihitung, target belum dibayar tetap menjadi rencana", () => {
  const targets = [
    { plannedAmount: 15000, actualAmount: 10000, paidAt },
    { plannedAmount: 20000, actualAmount: null, paidAt: null },
  ];
  assert.deepEqual(calculateKikiState(targets, [{ amount: 25000 }]), {
    planned: 35000,
    spent: 35000,
    overTarget: false,
  });
  assert.equal(
    calculateKikiState(targets, [{ amount: 25001 }]).overTarget,
    true,
  );
});

test("tanpa target, aktual Rp0, dan pembatalan pembayaran dihitung tepat", () => {
  assert.equal(calculateKikiState([], []).overTarget, false);
  assert.equal(calculateKikiState([], [{ amount: 1 }]).overTarget, true);
  assert.equal(
    calculateKikiState([{ plannedAmount: 0, actualAmount: 0, paidAt }], [])
      .spent,
    0,
  );
  assert.equal(
    calculateKikiState(
      [{ plannedAmount: 10000, actualAmount: null, paidAt: null }],
      [],
    ).spent,
    0,
  );
});

test("data pembayaran tidak konsisten dan nominal rusak ditolak", () => {
  assert.throws(() =>
    calculateKikiState(
      [{ plannedAmount: 15000, actualAmount: 10000, paidAt: null }],
      [],
    ),
  );
  assert.throws(() => calculateKikiState([], [{ amount: -1 }]));
  assert.throws(() =>
    calculateKikiState(
      [],
      [{ amount: Number.MAX_SAFE_INTEGER }, { amount: 1 }],
    ),
  );
});
