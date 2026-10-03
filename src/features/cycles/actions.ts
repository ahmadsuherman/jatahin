"use server";
import { cycleSchema } from "./schema";
import { validated } from "@/lib/validation";
import { actionError, type ActionResult } from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { createCycle } from "@/server/services/create-cycle";
import { refreshBudget } from "@/server/revalidate";
export async function createCycleAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const data = validated(cycleSchema, Object.fromEntries(form));
    const user = await actionUser();
    await createCycle(user.id, data);
    refreshBudget();
  } catch (error) {
    return actionError(error);
  }
  return { status: "success", message: "Cycle dimulai.", redirectTo: "/" };
}
