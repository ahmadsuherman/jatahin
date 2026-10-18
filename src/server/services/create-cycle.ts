import { z } from "zod";
import { cycleSchema } from "../../features/cycles/schema";
import { parseDay, todayKey, dayKey } from "../../lib/calendar";
import { InputError } from "../../lib/action-result";
import { generateCycleTargets } from "../../domain/generate-cycle-targets";
import { userTransaction } from "../transaction";
export async function createCycle(
  userId: string,
  data: z.infer<typeof cycleSchema>,
) {
  const today = todayKey();
  if (data.startsOn > today)
    throw new InputError("Periode jatah baru bisa dimulai hari ini atau sebelumnya.");
  let created = false;
  return userTransaction(userId, async (tx) => {
    created = false;
    const duplicate = await tx.cycle.findUnique({
      where: { userId_requestKey: { userId, requestKey: data.requestKey } },
    });
    if (duplicate) {
      if (
        dayKey(duplicate.startsOn) !== data.startsOn ||
        dayKey(duplicate.endsOn) !== data.endsOn ||
        duplicate.depositAmount !== data.depositAmount
      ) {
        throw new InputError(
          "Permintaan ini sudah digunakan. Muat ulang halaman untuk membuat periode jatah baru.",
        );
      }
      return duplicate;
    }
    const current = await tx.cycle.findFirst({
      where: { userId, startsOn: { lte: parseDay(today) }, endsOn: { gt: parseDay(today) } },
      select: { id: true },
    });
    if (current)
      throw new InputError("Periode jatahmu masih berjalan. Kamu bisa membuat periode baru setelah periode ini selesai.");
    const startsOn = parseDay(data.startsOn),
      endsOn = parseDay(data.endsOn);
    const overlap = await tx.cycle.findFirst({
      where: { userId, startsOn: { lt: endsOn }, endsOn: { gt: startsOn } },
    });
    if (overlap)
      throw new InputError(
        "Tanggal ini bertumpuk dengan periode jatah yang sudah ada.",
      );
    const templates = await tx.planTemplate.findMany({
      where: { userId, archivedAt: null },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }, { id: "asc" }],
    });
    const targets = generateCycleTargets(data.startsOn, data.endsOn, today, templates);
    const cycle = await tx.cycle.create({
      data: {
        userId,
        requestKey: data.requestKey,
        startsOn,
        endsOn,
        depositAmount: data.depositAmount,
        paydaySnapshot: endsOn.getUTCDate(),
      },
    });
    created = true;
    if (targets.length)
      await tx.dailyTarget.createMany({
        data: targets.map((target) => ({ ...target, cycleId: cycle.id })),
      });
    return cycle;
  }, (cycle) => created ? ({eventType:"period_created",entityType:"cycle",entityId:cycle.id,idempotencyKey:"period:"+userId+":"+data.requestKey}) : undefined);
}
