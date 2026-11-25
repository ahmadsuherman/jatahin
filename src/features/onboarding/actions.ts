"use server";

import { revalidatePath } from "next/cache";
import { validated } from "@/lib/validation";
import { actionError, type ActionResult } from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { markOnboardingSeen } from "@/server/services/mark-onboarding-seen";
import { markTourSeen } from "@/server/services/mark-tour-seen";
import { pageTourSchema, tutorialSchema } from "./schema";
import type { PageTourId } from "./tutorial-steps";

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

export async function finishPageTourAction(form: FormData): Promise<ActionResult> {
  try {
    const { tour } = validated(pageTourSchema, Object.fromEntries(form));
    const user = await actionUser();
    await markTourSeen(user.id, tour as PageTourId);
    return { status: "success", message: "Tur selesai." };
  } catch (error) {
    return actionError(error);
  }
}
