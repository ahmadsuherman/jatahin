import { z } from "zod";
import { pageTourIds } from "./tutorial-steps";

export const tutorialSchema = z.strictObject({
  intent: z.enum(["complete", "skip"]),
});

export const pageTourSchema = z.strictObject({
  tour: z.enum(pageTourIds as [string, ...string[]]),
  intent: z.enum(["complete", "skip"]),
});
