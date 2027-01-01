"use server";
import { revalidatePath } from "next/cache";
import { managedIdSchema } from "@/features/admin/schema";
import { actionError, type ActionResult } from "@/lib/action-result";
import { validated } from "@/lib/validation";
import { actionAdmin } from "@/server/require-admin";
import { deactivateUser, reactivateUser } from "@/server/services/manage-users";
import { deactivateSchema } from "./schema";

export async function deactivateUserAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    await actionAdmin();
    const { id, reason } = validated(deactivateSchema, Object.fromEntries(form));
    await deactivateUser(id, reason);
    revalidatePath("/profil/pengguna", "layout");
    return { status: "success", message: "Tersimpan. Pengguna ini hanya melihat halaman akun nonaktif." };
  } catch (error) { return actionError(error); }
}

export async function reactivateUserAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    await actionAdmin();
    await reactivateUser(validated(managedIdSchema, Object.fromEntries(form)).id);
    revalidatePath("/profil/pengguna", "layout");
    return { status: "success", message: "Akun aktif kembali." };
  } catch (error) { return actionError(error); }
}
