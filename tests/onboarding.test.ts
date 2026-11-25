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

test("product tour dimulai dengan sapaan Kiki dan menyorot anchor yang valid", async () => {
  const { tutorialSteps, TOUR_ROUTE } = await import("../src/features/onboarding/tutorial-steps");
  assert.equal(TOUR_ROUTE, "/beranda");
  assert.equal(tutorialSteps[0].targets, undefined);
  assert.ok(tutorialSteps.length >= 6);
  for (const step of tutorialSteps.slice(1)) {
    assert.ok(step.targets && step.targets.length > 0, step.title);
    for (const target of step.targets) assert.match(target, /^[a-z-]+$/);
  }
  assert.deepEqual(tutorialSteps.at(-1)?.targets, ["nav-pengaturan"]);
});

test("tur halaman tercatat sekali per id tanpa menduplikasi", async () => {
  const { hasSeenTour, withSeenTour } = await import("../src/features/onboarding/tutorial-steps");
  assert.equal(hasSeenTour("", "periode-baru"), false);
  const once = withSeenTour("", "periode-baru");
  assert.equal(once, "periode-baru");
  assert.equal(hasSeenTour(once, "periode-baru"), true);
  assert.equal(hasSeenTour(once, "pengeluaran-rutin"), false);
  const both = withSeenTour(once, "pengeluaran-rutin");
  assert.equal(both, "periode-baru,pengeluaran-rutin");
  assert.equal(withSeenTour(both, "periode-baru"), both);
});

test("tur halaman dimulai dengan sapaan dan hanya menerima id yang dikenal", async () => {
  const { pageTours } = await import("../src/features/onboarding/tutorial-steps");
  const { pageTourSchema } = await import("../src/features/onboarding/schema");
  for (const [id, steps] of Object.entries(pageTours)) {
    assert.equal((steps[0] as { targets?: readonly string[] }).targets, undefined, id);
    for (const step of steps.slice(1) as { title: string; targets?: readonly string[] }[]) {
      assert.ok(step.targets && step.targets.length > 0, step.title);
      for (const target of step.targets) assert.match(target, /^[a-z-]+$/);
    }
    assert.equal(pageTourSchema.safeParse({ tour: id, intent: "complete" }).success, true);
  }
  assert.equal(pageTourSchema.safeParse({ tour: "lainnya", intent: "skip" }).success, false);
  assert.equal(pageTourSchema.safeParse({ tour: "periode-baru", intent: "skip", userId: "x" }).success, false);
});
