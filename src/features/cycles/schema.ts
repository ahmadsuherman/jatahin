import { z } from "zod";
import { amountSchema, dateSchema } from "../../lib/validation";
import { cycleDayCount } from "../../domain/cycle-dates";
export const cycleSchema = z
  .object({
    startsOn: dateSchema,
    endsOn: dateSchema,
    depositAmount: amountSchema.refine(
      (value) => value > 0,
      "Deposit harus lebih dari Rp0.",
    ),
    requestKey: z.uuid(),
  })
  .refine((value) => {
    const days = cycleDayCount(value.startsOn, value.endsOn);
    return days >= 1 && days <= 62;
  }, "Cycle harus berlangsung 1–62 hari.");

export const createCycleSchema = cycleSchema.safeExtend({
  confirmed: z.literal("yes", {
    error: "Centang persetujuan setelah memeriksa deposit dan tanggal cycle.",
  }),
});
