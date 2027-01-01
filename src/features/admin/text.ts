import { z } from "zod";
import { unfilledPart } from "@/domain/message-templates";

/** Teks satu baris dari admin. Bagian [kurung siku] bawaan template harus sudah diganti. */
export const adminLine = (label: string, min: number, max: number) => z.string()
  .transform((value) => value.replace(/\s+/g, " ").trim())
  .pipe(z.string().min(min, `${label} minimal ${min} karakter.`).max(max, `${label} maksimal ${max} karakter.`))
  .refine((value) => !unfilledPart(value), `${label} masih memuat bagian [kurung siku] yang belum diisi.`);
