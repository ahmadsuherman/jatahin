import { z } from "zod";
import { MAX_ANNOUNCEMENT_LENGTH, parseWib } from "@/domain/announcements";
import { idSchema } from "@/lib/validation";

const wibSchema = z.string().transform((value, context) => {
  const date = parseWib(value);
  if (date) return date;
  context.addIssue({ code: "custom", message: "Masukkan tanggal dan jam yang valid." });
  return z.NEVER;
});

export const announcementSchema = z
  .object({
    id: idSchema.optional(),
    text: z.string()
      .transform((value) => value.replace(/\s+/g, " ").trim())
      .pipe(z.string()
        .min(5, "Tulis pengumuman minimal 5 karakter.")
        .max(MAX_ANNOUNCEMENT_LENGTH, `Pengumuman maksimal ${MAX_ANNOUNCEMENT_LENGTH} karakter.`)),
    tone: z.enum(["info", "penting"], { error: "Pilih jenis pengumuman." }),
    startsAt: wibSchema,
    endsAt: wibSchema,
  })
  .strict()
  .refine((data) => data.endsAt > data.startsAt, { message: "Waktu berakhir harus setelah waktu mulai.", path: ["endsAt"] });

export const announcementIdSchema = z.object({ id: idSchema }).strict();
export const announcementToggleSchema = z.object({ id: idSchema, published: z.enum(["true", "false"]) }).strict();
