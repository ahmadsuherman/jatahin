"use server";

import { feedbackSchema } from "./schema";
import { validated } from "@/lib/validation";
import { actionError, type ActionResult } from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { appendFeedback } from "@/server/integrations/google-sheets";

export async function sendFeedbackAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const data = validated(feedbackSchema, Object.fromEntries(form));
    const user = await actionUser();
    await appendFeedback(data, { name: user.name, email: user.email });
    return {
      status: "success",
      message: "Terima kasih! Masukanmu sudah tersimpan.",
    };
  } catch (error) {
    return actionError(error);
  }
}
