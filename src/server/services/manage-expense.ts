import { z } from "zod";
import {
  expenseSchema,
  deleteExpenseSchema,
} from "../../features/expenses/schema";
import { InputError } from "../../lib/action-result";
import { parseDay, todayKey } from "../../lib/calendar";
import { userTransaction } from "../transaction";
export async function saveExpense(
  userId: string,
  data: z.infer<typeof expenseSchema>,
) {
  return userTransaction(userId, async (tx) => {
    const cycle = await tx.cycle.findFirst({
      where: { id: data.cycleId, userId },
    });
    if (!cycle) throw new InputError("Periode jatah tidak ditemukan.");
    const spentOn = parseDay(data.spentOn);
    if (
      spentOn < cycle.startsOn ||
      spentOn >= cycle.endsOn ||
      data.spentOn > todayKey()
    ) {
      throw new InputError(
        "Tanggal pengeluaran harus berada dalam periode jatah dan tidak melewati hari ini.",
      );
    }
    const fields = {
      name: data.name,
      amount: data.amount,
      spentOn,
      note: data.note || null,
    };
    if (data.id) {
      const result = await tx.extraExpense.updateMany({
        where: { id: data.id, cycleId: cycle.id, version: data.version },
        data: { ...fields, version: { increment: 1 } },
      });
      if (result.count !== 1)
        throw new InputError(
          "Data berubah atau tidak ditemukan. Muat ulang halaman.",
        );
    } else {
      const duplicate = await tx.extraExpense.findUnique({
        where: {
          cycleId_requestKey: {
            cycleId: cycle.id,
            requestKey: data.requestKey,
          },
        },
      });
      if (duplicate) {
        if (
          duplicate.name !== fields.name ||
          duplicate.amount !== fields.amount ||
          duplicate.spentOn.getTime() !== spentOn.getTime() ||
          duplicate.note !== fields.note
        ) {
          throw new InputError(
            "Permintaan ini sudah digunakan. Muat ulang halaman untuk mencatat pengeluaran baru.",
          );
        }
        return;
      }
      await tx.extraExpense.create({
        data: { ...fields, cycleId: cycle.id, requestKey: data.requestKey },
      });
    }
  });
}
export async function removeExpense(
  userId: string,
  data: z.infer<typeof deleteExpenseSchema>,
) {
  return userTransaction(userId, async (tx) => {
    const result = await tx.extraExpense.deleteMany({
      where: { id: data.id, version: data.version, cycle: { userId } },
    });
    if (result.count !== 1)
      throw new InputError(
        "Data berubah atau tidak ditemukan. Muat ulang halaman.",
      );
  });
}
