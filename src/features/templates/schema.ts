import { z } from "zod";
import {
  amountSchema,
  idSchema,
  nameSchema,
} from "../../lib/validation";

const MONTH_DAY_VALUES = Array.from({ length: 31 }, (_, index) => String(index + 1)) as [string, ...string[]];
const unique = (values: readonly string[]) => new Set(values).size === values.length;

export const templateSchema = z
  .object({
    id: idSchema.optional(),
    name: nameSchema,
    plannedAmount: amountSchema,
    // Jadwal: hari dalam seminggu, atau tanggal tertentu tiap bulan.
    schedule: z.enum(["weekly", "monthly"]).default("weekly"),
    days: z.array(z.enum(["1", "2", "4", "8", "16", "32", "64"])).max(7).default([]),
    monthDays: z.array(z.enum(MONTH_DAY_VALUES)).max(31).default([]),
    // Centang "Tambahkan juga ke periode jatah ini".
    applyToCycle: z.literal("on").optional(),
  })
  .superRefine((data, context) => {
    const [field, values, message] = data.schedule === "weekly"
      ? (["days", data.days, "Pilih setidaknya satu hari."] as const)
      : (["monthDays", data.monthDays, "Pilih setidaknya satu tanggal."] as const);
    if (!values.length) context.addIssue({ code: "custom", path: [field], message });
    else if (!unique(values)) context.addIssue({ code: "custom", path: [field], message: "Pilihan tidak boleh sama." });
  });

export const reorderTemplatesSchema = z.strictObject({
  ids: z.array(idSchema).min(1).max(100).refine(
    (ids) => new Set(ids).size === ids.length,
    "Daftar pengeluaran tidak boleh berisi item yang sama.",
  ),
});
