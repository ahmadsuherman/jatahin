import { db } from "../db";
import { parseDay, todayKey, dayKey } from "@/lib/calendar";
import { calculateBudget } from "@/domain/calculate-budget";
export async function activeCycle(userId: string) {
  const today = parseDay(todayKey());
  return db.cycle.findFirst({
    where: { userId, startsOn: { lte: today }, endsOn: { gt: today } },
    include: {
      dailyTargets: {
        orderBy: [{ targetOn: "asc" }, { sortOrder: "asc" }, { id: "asc" }],
      },
      extraExpenses: { orderBy: [{ spentOn: "desc" }, { createdAt: "desc" }] },
    },
  });
}
export function cycleBudget(
  cycle: NonNullable<Awaited<ReturnType<typeof activeCycle>>>,
) {
  return calculateBudget({
    depositAmount: cycle.depositAmount,
    startsOn: dayKey(cycle.startsOn),
    endsOn: dayKey(cycle.endsOn),
    today: todayKey(),
    targets: cycle.dailyTargets,
    extras: cycle.extraExpenses,
  });
}
