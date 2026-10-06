import { z } from "zod";
import {
  amountSchema,
  idSchema,
  nameSchema,
} from "../../lib/validation";
export const templateSchema = z.object({
  id: idSchema.optional(),
  name: nameSchema,
  plannedAmount: amountSchema,
  days: z
    .array(z.enum(["1", "2", "4", "8", "16", "32", "64"]))
    .min(1, "Pilih setidaknya satu hari.")
    .max(7)
    .refine((days) => new Set(days).size === days.length),
});

export const reorderTemplatesSchema = z.strictObject({
  ids: z.array(idSchema).min(1).max(100).refine(
    (ids) => new Set(ids).size === ids.length,
    "Daftar pengeluaran tidak boleh berisi item yang sama.",
  ),
});
