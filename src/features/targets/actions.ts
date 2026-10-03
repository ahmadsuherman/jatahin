"use server";
import { targetSchema } from "./schema";
import { validated } from "@/lib/validation";
import { actionError, type ActionResult } from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { updateTarget } from "@/server/services/update-target";
import { refreshBudget } from "@/server/revalidate";
export async function updateTargetAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const data = validated(targetSchema, Object.fromEntries(form));
    const user = await actionUser();
    await updateTarget(user.id, data);
    refreshBudget();
    return {
      status: "success",
      message:
        data.operation === "unpay"
          ? "Pembayaran dibatalkan."
          : "Pembayaran tersimpan.",
    };
  } catch (error) {
    return actionError(error);
  }
}
