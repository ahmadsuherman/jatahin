import assert from "node:assert/strict";
import { test } from "node:test";
import { homeMood, kikiActivity } from "../src/domain/kiki-mood";

const calm = { activity: { idle: 0, streak: 1 }, hour: 10, paid: 0, total: 2, balance: 100_000, overTarget: false, event: false };

test("hari tanpa catatan dan rentetan dihitung dari tanggal catatan", () => {
  const today = "2026-03-02";
  assert.deepEqual(kikiActivity([], today, today), { idle: 0, streak: 0 });
  assert.deepEqual(kikiActivity([], today, "2026-02-26"), { idle: 4, streak: 0 });
  assert.deepEqual(kikiActivity(["2026-03-02", "2026-03-02", "2026-03-01", "2026-02-28", "2026-02-26"], today, "2026-02-01"), { idle: 0, streak: 3 });
  assert.deepEqual(kikiActivity(["2026-03-01", "2026-02-28"], today, "2026-02-01"), { idle: 1, streak: 2 });
  assert.deepEqual(kikiActivity(["2026-02-28"], today, "2026-02-01"), { idle: 2, streak: 0 });
  assert.deepEqual(kikiActivity(["2026-03-09"], today, "2026-03-01"), { idle: 1, streak: 0 });
});

test("suasana Beranda mendahulukan yang perlu diperhatikan", () => {
  const mood = (change: Partial<Parameters<typeof homeMood>[0]>) => homeMood({ ...calm, ...change }).mood;
  const idle = (days: number) => ({ idle: days, streak: 0 });
  assert.equal(mood({}), "ready");
  assert.equal(mood({ activity: idle(3), balance: -1, overTarget: true }), "sad");
  assert.equal(mood({ activity: idle(2), balance: -1, overTarget: true }), "worried");
  assert.equal(mood({ activity: idle(2), overTarget: true }), "full");
  assert.equal(mood({ activity: idle(2), event: true }), "waiting");
  assert.equal(mood({ activity: { idle: 0, streak: 7 }, paid: 2 }), "proud");
  assert.equal(mood({ activity: { idle: 0, streak: 6 }, paid: 2 }), "happy");
  assert.equal(mood({ hour: 21, event: true }), "sleepy");
  assert.equal(mood({ hour: 4 }), "sleepy");
  assert.equal(mood({ hour: 5, event: true }), "party");
  assert.equal(mood({ total: 0 }), "ready");
});
