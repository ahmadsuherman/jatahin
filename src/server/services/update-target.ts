import { z } from "zod";
import { targetSchema } from "../../features/targets/schema";
import { InputError } from "../../lib/action-result";
import { dayKey, todayKey } from "../../lib/calendar";
import { userTransaction } from "../transaction";
export async function updateTarget(
  userId: string,
  data: z.infer<typeof targetSchema>,
) {
  return userTransaction(userId, async (tx) => {
    const target = await tx.dailyTarget.findFirst({
      where: { id: data.id, cycle: { userId } },
    });
    if (!target) throw new InputError("Target tidak ditemukan.");
    if (dayKey(target.targetOn) > todayKey())
      throw new InputError("Target ini belum tiba harinya.");
    if (data.operation === "edit" && !target.paidAt)
      throw new InputError("Centang pembayaran sebelum mengubah aktual.");
    const result = await tx.dailyTarget.updateMany({
      where: { id: data.id, version: data.version },
      data: {
        actualAmount: data.operation === "unpay" ? null : data.actualAmount,
        paidAt:
          data.operation === "unpay" ? null : (target.paidAt ?? new Date()),
        version: { increment: 1 },
      },
    });
    if (result.count !== 1)
      throw new InputError(
        "Data berubah di tab lain. Muat ulang halaman lalu coba lagi.",
      );
  }, () => ({eventType:data.operation === "unpay" ? "target_unpaid" : data.operation === "edit" ? "target_actual_updated" : "target_paid",entityType:"target",entityId:data.id,idempotencyKey:"target:"+data.id+":"+data.version+":"+data.operation}));
}
