import { z } from "zod";
import { cycleSchema } from "../../features/cycles/schema";
import { parseDay, todayKey, dayKey } from "../../lib/calendar";
import { InputError } from "../../lib/action-result";
import { generateDailyTargets } from "../../domain/generate-daily-targets";
import { userTransaction } from "../transaction";
export async function createCycle(
  userId: string,
  data: z.infer<typeof cycleSchema>,
) {
  if (data.startsOn > todayKey())
    throw new InputError("Periode jatah baru bisa dimulai hari ini atau sebelumnya.");
  return userTransaction(userId, async (tx) => {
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
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
    if (!user.paydayDay)
      throw new InputError("Atur tanggal gajian di Profil terlebih dahulu.");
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
    const targets = generateDailyTargets(data.startsOn, data.endsOn, templates);
    const cycle = await tx.cycle.create({
      data: {
        userId,
        requestKey: data.requestKey,
        startsOn,
        endsOn,
        depositAmount: data.depositAmount,
        paydaySnapshot: user.paydayDay,
      },
    });
    if (targets.length)
      await tx.dailyTarget.createMany({
        data: targets.map((target) => ({ ...target, cycleId: cycle.id })),
      });
    return cycle;
  });
}
