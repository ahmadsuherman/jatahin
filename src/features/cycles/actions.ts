"use server";
import { createCycleSchema } from "./schema";
import { validated } from "@/lib/validation";
import { actionError, type ActionResult } from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { createCycle } from "@/server/services/create-cycle";
import { refreshBudget } from "@/server/revalidate";
import { applyRoutinesSchema } from "./apply-routines-schema";
import { applyCycleRoutines } from "@/server/services/apply-cycle-routines";
export async function createCycleAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const data = validated(createCycleSchema, Object.fromEntries(form));
    const user = await actionUser();
    await createCycle(user.id, data);
    refreshBudget();
  } catch (error) {
    return actionError(error);
  }
  return { status: "success", message: "Periode jatah dimulai.", redirectTo: "/beranda" };
}

export async function applyCycleRoutinesAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const data = validated(applyRoutinesSchema, Object.fromEntries(form));
    const user = await actionUser();
    const count = await applyCycleRoutines(user.id, data.cycleId);
    refreshBudget();
    return {
      status: "success",
      message: `${count} target harian sudah dibuat. Yuk, cek pengeluaran rutin hari ini.`,
      redirectTo: "/beranda",
    };
  } catch (error) {
    return actionError(error);
  }
}
