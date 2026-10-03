import { z } from "zod";
import {
  amountSchema,
  dateSchema,
  idSchema,
  integerSchema,
  nameSchema,
} from "../../lib/validation";
export const expenseSchema = z
  .object({
    id: idSchema.optional(),
    version: integerSchema.optional(),
    cycleId: idSchema,
    requestKey: z.uuid(),
    spentOn: dateSchema,
    name: nameSchema,
    amount: amountSchema.refine(
      (value) => value > 0,
      "Pengeluaran harus lebih dari Rp0.",
    ),
    note: z.string().trim().max(500),
  })
  .refine(
    (value) => !value.id || value.version !== undefined,
    "Versi pengeluaran tidak valid.",
  );
export const deleteExpenseSchema = z.object({
  id: idSchema,
  version: integerSchema,
});
