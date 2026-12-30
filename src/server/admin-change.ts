import { revalidatePath, revalidateTag } from "next/cache";
import { actionError, type ActionResult } from "@/lib/action-result";
import { actionAdmin } from "./require-admin";

/** Aksi admin: akses diperiksa sebelum isian dibaca, lalu semua halaman memuat data baru. */
export async function adminChange(tag: string, run: () => Promise<string>): Promise<ActionResult> {
  try {
    await actionAdmin();
    const message = await run();
    revalidateTag(tag);
    revalidatePath("/", "layout");
    return { status: "success", message };
  } catch (error) {
    return actionError(error);
  }
}
