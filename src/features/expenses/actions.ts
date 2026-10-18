"use server";
import { expenseSchema, deleteExpenseSchema } from "./schema";
import { validated } from "@/lib/validation";
import { actionError, type ActionResult } from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { saveExpense, removeExpense } from "@/server/services/manage-expense";
import { refreshBudget } from "@/server/revalidate";
import { scanReceipt, type ReceiptDraft } from "@/server/services/scan-receipt";
import { receiptScanIsConfigured } from "@/lib/env";
export type ReceiptScanResult =
  | { status: "success"; draft: ReceiptDraft }
  | { status: "error"; message: string };
export async function saveExpenseAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const data = validated(expenseSchema, Object.fromEntries(form));
    const user = await actionUser();
    await saveExpense(user.id, data);
    refreshBudget();
    return { status: "success", message: "Pengeluaran tersimpan." };
  } catch (error) {
    return actionError(error);
  }
}
export async function deleteExpenseAction(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  try {
    const data = validated(deleteExpenseSchema, Object.fromEntries(form));
    const user = await actionUser();
    await removeExpense(user.id, data);
    refreshBudget();
    return { status: "success", message: "Pengeluaran dihapus." };
  } catch (error) {
    return actionError(error);
  }
}
export async function scanReceiptAction(form: FormData): Promise<ReceiptScanResult> {
  try {
    if (!receiptScanIsConfigured())
      return { status: "error", message: "Foto struk belum tersedia." };
    await actionUser();
    const photo = form.get("photo");
    if (!(photo instanceof File))
      return { status: "error", message: "Pilih foto struk terlebih dahulu." };
    return { status: "success", draft: await scanReceipt(photo) };
  } catch (error) {
    const result = actionError(error);
    return {
      status: "error",
      message: result.message === "Belum berhasil menyimpan. Coba lagi sebentar."
        ? "Struk belum berhasil dibaca. Coba lagi sebentar."
        : result.message,
    };
  }
}
