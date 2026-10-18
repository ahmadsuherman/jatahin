"use server";

import { revalidatePath } from "next/cache";
import { validated } from "@/lib/validation";
import { actionError, type ActionResult } from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { markOnboardingSeen } from "@/server/services/mark-onboarding-seen";
import { tutorialSchema } from "./schema";

export async function finishTutorialAction(form: FormData): Promise<ActionResult> {
  try {
    validated(tutorialSchema, Object.fromEntries(form));
    const user = await actionUser();
    await markOnboardingSeen(user.id);
    revalidatePath("/", "layout");
    return { status: "success", message: "Panduan Kiki bisa dibuka kembali di Pengaturan." };
  } catch (error) {
    return actionError(error);
  }
}
