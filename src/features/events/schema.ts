import { z } from "zod";
import { eventScenes, fitsInYear, MAX_GREETING_LENGTH, type EventScene } from "@/domain/events";
import { dateSchema, idSchema } from "@/lib/validation";

export const eventSchema = z
  .object({
    id: idSchema.optional(),
    scene: z.enum(eventScenes.map(({ id }) => id) as [EventScene, ...EventScene[]], { error: "Pilih gambar hiasan." }),
    greeting: z.string()
      .transform((value) => value.replace(/\s+/g, " ").trim())
      .pipe(z.string()
        .min(3, "Tulis ucapan minimal 3 karakter.")
        .max(MAX_GREETING_LENGTH, `Ucapan maksimal ${MAX_GREETING_LENGTH} karakter.`)),
    startsOn: dateSchema,
    endsOn: dateSchema,
    yearly: z.enum(["true", "false"]).transform((value) => value === "true"),
  })
  .strict()
  .refine((data) => data.endsOn >= data.startsOn, { message: "Hari terakhir tidak boleh sebelum hari mulai.", path: ["endsOn"] })
  .refine((data) => !data.yearly || fitsInYear(data), { message: "Acara tahunan harus lebih pendek dari satu tahun.", path: ["endsOn"] });
