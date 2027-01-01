import { z } from "zod";
import { emailAudiences, type EmailAudience } from "@/domain/email-audience";
import { messageTemplate, unfilledPart } from "@/domain/message-templates";
import { adminLine } from "@/features/admin/text";
import { idSchema } from "@/lib/validation";

export const MAX_EMAIL_LINE = 90, MAX_EMAIL_BODY = 1500;

export const emailSchema = z.object({
  requestKey: z.uuid(),
  template: z.string().refine((id) => Boolean(messageTemplate(id)), "Pilih template email."),
  audience: z.enum(["satu", ...emailAudiences.map(({ id }) => id)] as [EmailAudience, ...EmailAudience[]], { error: "Pilih penerima." }),
  userId: idSchema.optional(),
  subject: adminLine("Subjek", 5, MAX_EMAIL_LINE),
  heading: adminLine("Judul", 3, MAX_EMAIL_LINE),
  body: z.string().transform((value) => value.replace(/\r\n?/g, "\n").trim())
    .pipe(z.string().min(20, "Isi email minimal 20 karakter.").max(MAX_EMAIL_BODY, `Isi email maksimal ${MAX_EMAIL_BODY} karakter.`))
    .refine((value) => !unfilledPart(value), "Isi email masih memuat bagian [kurung siku] yang belum diisi."),
  intent: z.enum(["uji", "kirim"]),
}).strict();

export const emailPreferenceSchema = z.object({ token: z.string().max(80).optional(), receive: z.enum(["true", "false"]) }).strict();
