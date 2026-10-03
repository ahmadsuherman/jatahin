import { z } from "zod";

export const feedbackSchema = z
  .object({
    category: z.enum(["feature", "issue", "other"], {
      error: "Pilih jenis masukan yang tersedia.",
    }),
    message: z
      .string()
      .trim()
      .min(10, "Tulis masukan minimal 10 karakter.")
      .max(2000, "Masukan maksimal 2.000 karakter."),
  })
  .strict();

export type FeedbackInput = z.infer<typeof feedbackSchema>;
