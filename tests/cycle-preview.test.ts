import assert from "node:assert/strict";
import { test } from "node:test";
import { cyclePreview } from "../src/domain/cycle-preview";

const lunch = { id: "a", name: "Makan siang", plannedAmount: 25000, activeDaysMask: 127, monthDaysMask: 0, sortOrder: 0 };
const base = { depositAmount: 1000000, startsOn: "2026-12-30", endsOn: "2027-01-09", today: "2026-12-30", templates: [lunch], savingGoals: [] };

test("perkiraan periode menyisihkan rutin dan tabungan", () => {
  const plain = cyclePreview(base);
  assert.equal(plain?.days, 10);
  assert.equal(plain?.remainingTarget, 250000);
  assert.equal(plain?.safePerDay, 75000);
  const goal = { targetAmount: 100000, initialAmount: 0, startsOn: "2026-12-30", targetOn: "2027-01-08", deposits: [] };
  const saving = cyclePreview({ ...base, savingGoals: [goal] });
  assert.equal(saving?.reserved, 100000);
  assert.equal(saving?.free, 650000);
});

test("perkiraan kosong untuk rentang yang tidak bisa disimpan", () => {
  assert.equal(cyclePreview({ ...base, endsOn: "" }), null);
  assert.equal(cyclePreview({ ...base, startsOn: "" }), null);
  assert.equal(cyclePreview({ ...base, endsOn: base.startsOn }), null);
  assert.equal(cyclePreview({ ...base, endsOn: "2027-03-15" }), null);
  assert.equal(cyclePreview({ ...base, startsOn: "2026-12-31" }), null);
  assert.equal(cyclePreview({ ...base, startsOn: "2026-12-10", endsOn: "2026-12-20" })?.safePerDay, null);
});
