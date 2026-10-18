import { InputError } from "../../lib/action-result";
import { userTransaction } from "../transaction";

export async function reorderTemplates(userId: string, ids: readonly string[]) {
  return userTransaction(userId, async (tx) => {
    const active = await tx.planTemplate.findMany({
      where: { userId, archivedAt: null },
      select: { id: true },
    });
    const selected = new Set(ids);
    if (!ids.length || selected.size !== ids.length || active.length !== ids.length ||
      active.some((item) => !selected.has(item.id))) {
      throw new InputError("Daftar pengeluaran berubah. Muat ulang halaman sebelum mengatur urutan lagi.");
    }
    for (const [sortOrder, id] of ids.entries()) {
      await tx.planTemplate.updateMany({
        where: { id, userId, archivedAt: null },
        data: { sortOrder },
      });
    }
  }, () => ({eventType:"routine_reordered",entityType:"user",entityId:userId,count:ids.length}));
}
