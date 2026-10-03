import { dayKey, parseDay, todayKey } from "../../lib/calendar";
import { InputError } from "../../lib/action-result";
import { generateRemainingTargets } from "../../domain/generate-remaining-targets";
import { userTransaction } from "../transaction";

export async function applyCycleRoutines(userId: string, cycleId: string) {
  return userTransaction(userId, async (tx) => {
    const today = todayKey();
    const date = parseDay(today);
    const cycle = await tx.cycle.findFirst({
      where: {
        id: cycleId,
        userId,
        startsOn: { lte: date },
        endsOn: { gt: date },
      },
      include: { _count: { select: { dailyTargets: true } } },
    });
    if (!cycle) throw new InputError("Cycle berjalan tidak ditemukan.");
    if (cycle._count.dailyTargets)
      throw new InputError(
        "Cycle ini sudah memiliki target. Rencana yang tersimpan tetap digunakan.",
      );
    const templates = await tx.planTemplate.findMany({
      where: { userId, archivedAt: null },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    if (!templates.length) throw new InputError("Tambahkan rutinitas terlebih dahulu.");
    const targets = generateRemainingTargets(
      dayKey(cycle.startsOn),
      dayKey(cycle.endsOn),
      today,
      templates,
    );
    if (!targets.length)
      throw new InputError(
        "Hari aktif rutinitas tidak jatuh di sisa cycle ini. Periksa hari aktifnya.",
      );
    await tx.dailyTarget.createMany({
      data: targets.map((target) => ({ ...target, cycleId: cycle.id })),
    });
    return targets.length;
  });
}
