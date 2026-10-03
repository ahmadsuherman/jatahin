import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldShowTutorial } from "../src/features/onboarding/tutorial-steps";
import { tutorialSchema } from "../src/features/onboarding/schema";

test("tutorial otomatis hanya bagi akun yang belum melihat panduan dan belum memiliki target", () => {
  assert.equal(shouldShowTutorial(false, false), true);
  assert.equal(shouldShowTutorial(true, false), false);
  assert.equal(shouldShowTutorial(false, true), false);
  assert.equal(shouldShowTutorial(true, true), false);
});

test("status tutorial menerima selesai atau lewati tanpa identitas dari client", () => {
  assert.equal(tutorialSchema.safeParse({ intent: "complete" }).success, true);
  assert.equal(tutorialSchema.safeParse({ intent: "skip" }).success, true);
  assert.equal(tutorialSchema.safeParse({ intent: "reset" }).success, false);
  assert.equal(tutorialSchema.safeParse({ intent: "skip", userId: "other" }).success, false);
});
