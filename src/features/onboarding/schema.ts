import { z } from "zod";

export const tutorialSchema = z.strictObject({
  intent: z.enum(["complete", "skip"]),
});
