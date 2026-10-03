import { z } from "zod";
import {
  amountSchema,
  idSchema,
  integerSchema,
  nameSchema,
} from "@/lib/validation";
export const templateSchema = z.object({
  id: idSchema.optional(),
  name: nameSchema,
  plannedAmount: amountSchema,
  days: z
    .array(z.enum(["1", "2", "4", "8", "16", "32", "64"]))
    .min(1, "Pilih setidaknya satu hari.")
    .max(7)
    .refine((days) => new Set(days).size === days.length),
  sortOrder: integerSchema,
});
