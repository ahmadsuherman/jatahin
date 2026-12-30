import { z } from "zod";
import { amountSchema, dateSchema, idSchema, integerSchema, nameSchema } from "../../lib/validation";

const positiveAmount = amountSchema.refine((value) => value > 0, "Nominal harus lebih dari Rp0.");
const optionalAmount = z.preprocess((value) => (value === "" || value === undefined ? "0" : value), amountSchema);

export const createGoalSchema = z
  .object({
    requestKey: z.uuid(),
    name: nameSchema,
    targetAmount: positiveAmount,
    initialAmount: optionalAmount,
    mode: z.enum(["durasi", "tanggal"]),
    durationAmount: z.string().optional(),
    durationUnit: z.enum(["minggu", "bulan"]).optional(),
    targetOn: z.string().optional(),
  })
  .refine((value) => value.initialAmount < value.targetAmount, {
    message: "Dana yang sudah terkumpul harus lebih kecil dari harga target.",
    path: ["initialAmount"],
  })
  .refine(
    (value) =>
      value.mode === "tanggal"
        ? dateSchema.safeParse(value.targetOn).success
        : /^\d{1,3}$/.test(value.durationAmount ?? "") &&
          Number(value.durationAmount) >= 1 &&
          Number(value.durationAmount) <= (value.durationUnit === "minggu" ? 520 : 120) &&
          value.durationUnit !== undefined,
    { message: "Tentukan kapan target ingin tercapai.", path: ["targetOn"] },
  );

export const updateGoalSchema = z.object({
  id: idSchema,
  version: integerSchema,
  name: nameSchema,
  targetAmount: positiveAmount,
  targetOn: dateSchema,
});

export const goalVersionSchema = z.object({ id: idSchema, version: integerSchema });

export const depositSchema = z.object({
  goalId: idSchema,
  requestKey: z.uuid(),
  kind: z.enum(["setor", "tarik"]),
  amount: positiveAmount,
  savedOn: dateSchema,
  note: z.string().trim().max(200).optional().default(""),
});

export const deleteDepositSchema = z.object({ id: idSchema });

export const updateDepositSchema = z.object({
  id: idSchema,
  // Nominal sebelumnya, agar perubahan dari tab lain tidak tertimpa.
  previousAmount: amountSchema,
  amount: positiveAmount,
});

export const goalIdSchema = z.object({ goalId: idSchema }).strict();
export const inviteTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{32}$/, "Tautan undangan tidak valid.");
export const acceptInviteSchema = z.object({ token: inviteTokenSchema });
export const removeMemberSchema = z.object({ goalId: idSchema, memberId: idSchema });
