import { z } from "zod";
import { idSchema } from "@/lib/validation";

export const MIN_REASON = 10, MAX_REASON = 300;
export const reasonPresets = [
  ["Melanggar ketentuan", "Akun ini dipakai dengan cara yang melanggar Syarat dan Ketentuan Jatahin."],
  ["Aktivitas tidak wajar", "Kami menemukan aktivitas tidak wajar di akun ini dan menutup aksesnya sementara demi keamanan."],
  ["Permintaan pemilik", "Akun ini dinonaktifkan sesuai permintaan pemiliknya."],
] as const;

export const deactivateSchema = z.object({
  id: idSchema,
  reason: z.string().transform((value) => value.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim())
    .pipe(z.string().min(MIN_REASON, `Alasan minimal ${MIN_REASON} karakter.`).max(MAX_REASON, `Alasan maksimal ${MAX_REASON} karakter.`)),
}).strict();
