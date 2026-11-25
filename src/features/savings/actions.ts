"use server";
import { revalidatePath } from "next/cache";
import { validated } from "@/lib/validation";
import { actionError, type ActionResult } from "@/lib/action-result";
import { actionUser } from "@/server/require-user";
import { refreshBudget } from "@/server/revalidate";
import {
  addDeposit,
  archiveGoal,
  createGoal,
  deleteDeposit,
  updateDeposit,
  updateGoal,
} from "@/server/services/manage-savings";
import {
  createGoalSchema,
  deleteDepositSchema,
  depositSchema,
  goalVersionSchema,
  updateDepositSchema,
  updateGoalSchema,
} from "./schema";

function refreshSavings() {
  refreshBudget();
  revalidatePath("/tabungan");
  revalidatePath("/tabungan/[goalId]", "page");
}

export async function createGoalAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const data = validated(createGoalSchema, Object.fromEntries(form));
    const user = await actionUser();
    const id = await createGoal(user.id, data);
    refreshSavings();
    return { status: "success", message: "Target tabungan dibuat.", redirectTo: `/tabungan/${id}` };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateGoalAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const data = validated(updateGoalSchema, Object.fromEntries(form));
    const user = await actionUser();
    await updateGoal(user.id, data);
    refreshSavings();
    return { status: "success", message: "Target diperbarui." };
  } catch (error) {
    return actionError(error);
  }
}

export async function archiveGoalAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const data = validated(goalVersionSchema, Object.fromEntries(form));
    const archive = form.get("archive") !== "restore";
    const user = await actionUser();
    await archiveGoal(user.id, data, archive);
    refreshSavings();
    return archive
      ? { status: "success", message: "Target diarsipkan.", redirectTo: "/tabungan" }
      : { status: "success", message: "Target diaktifkan kembali." };
  } catch (error) {
    return actionError(error);
  }
}

export async function depositAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const data = validated(depositSchema, Object.fromEntries(form));
    const user = await actionUser();
    const { achieved } = await addDeposit(user.id, data);
    refreshSavings();
    return {
      status: "success",
      message: achieved && data.kind === "setor"
        ? "Target tercapai! Selamat, Kiki ikut senang."
        : data.kind === "tarik" ? "Penarikan dicatat." : "Setoran dicatat.",
    };
  } catch (error) {
    return actionError(error);
  }
}

export async function deleteDepositAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const data = validated(deleteDepositSchema, Object.fromEntries(form));
    const user = await actionUser();
    await deleteDeposit(user.id, data);
    refreshSavings();
    return { status: "success", message: "Catatan setoran dihapus." };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateDepositAction(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const data = validated(updateDepositSchema, Object.fromEntries(form));
    const user = await actionUser();
    const { achieved } = await updateDeposit(user.id, data);
    refreshSavings();
    return { status: "success", message: achieved ? "Nominal tersimpan. Target tercapai!" : "Nominal setoran tersimpan." };
  } catch (error) {
    return actionError(error);
  }
}
