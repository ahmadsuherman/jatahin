import { z } from "zod";
import { parseDay } from "./calendar";
import { InputError } from "./action-result";
import { formatMoneyInput, MAX_RUPIAH } from "./money-input";
z.config(z.locales.id());
export const idSchema = z
  .string()
  .min(1)
  .max(30)
  .regex(/^[a-z0-9]+$/);
/** Satu-satunya pintu masuk nominal. Batasnya mengikuti kolom Int MySQL, jadi tidak ada nilai yang gagal disimpan. */
export const amountSchema = z
  .string()
  .regex(/^\d+$/, "Masukkan nominal rupiah tanpa titik atau koma.")
  .transform(Number)
  .refine(
    (value) => value <= MAX_RUPIAH,
    `Nominal terlalu besar. Maksimal Rp${formatMoneyInput(String(MAX_RUPIAH))}.`,
  );
export const integerSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().int().min(0).max(1_000_000));
export const dateSchema = z.string().refine((value) => {
  try {
    const day = parseDay(value);
    return day.getUTCFullYear() >= 2000 && day.getUTCFullYear() <= 2100;
  } catch {
    return false;
  }
}, "Masukkan tanggal yang valid.");
export const nameSchema = z
  .string()
  .trim()
  .min(1, "Nama wajib diisi.")
  .max(100);
export function validated<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success)
    throw new InputError(
      result.error.issues[0]?.message ?? "Periksa kembali isianmu.",
    );
  return result.data;
}
