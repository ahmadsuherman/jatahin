"use server";
import { expenseSchema, deleteExpenseSchema } from "./schema";
import { validated } from "@/lib/validation";
import { actionError, type ActionResult } from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { saveExpense, removeExpense } from "@/server/services/manage-expense";
import { refreshBudget } from "@/server/revalidate";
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
