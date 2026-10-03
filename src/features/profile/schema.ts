import { z } from "zod";
export const profileSchema = z.object({
  paydayDay: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(1, "Tanggal gajian harus 1–31.")
        .max(31, "Tanggal gajian harus 1–31."),
    ),
});
