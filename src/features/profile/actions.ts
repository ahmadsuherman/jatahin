"use server";
import { profileSchema } from "./schema";
import { validated } from "@/lib/validation";
import { actionError, type ActionResult } from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { db } from "@/server/db";
import { refreshProfile } from "@/server/revalidate";
export async function saveProfileAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const data = validated(profileSchema, Object.fromEntries(form));
    const user = await actionUser();
    await db.user.update({ where: { id: user.id }, data });
    refreshProfile();
    return {
      status: "success",
      message:
        "Tanggal gajian tersimpan. Periode jatah berjalan tetap mengikuti tanggal sebelumnya.",
      ...(user.paydayDay === null ? { redirectTo: "/beranda" } : {}),
    };
  } catch (error) {
    return actionError(error);
  }
}
