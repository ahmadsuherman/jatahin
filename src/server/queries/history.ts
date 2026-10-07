import { db } from "../db";
import { dayKey } from "../../lib/calendar";
import { createHistoryReport } from "../../domain/history-report";

export async function historyReport(userId: string, periodIds?: readonly string[]) {
  return db.$transaction(async (transaction) => {
    const where = { userId, ...(periodIds ? { id: { in: [...periodIds] } } : {}) };
    const cycles = await transaction.cycle.findMany({
      where,
      orderBy: [{ startsOn: "asc" }, { id: "asc" }],
      select: { id: true, startsOn: true, endsOn: true, depositAmount: true },
    });
    const ids = cycles.map((cycle) => cycle.id);
    const routines = await transaction.dailyTarget.groupBy({
      by: ["cycleId"],
      where: { cycleId: { in: ids }, cycle: { userId }, paidAt: { not: null } },
      _sum: { actualAmount: true },
    });
    const extras = await transaction.extraExpense.groupBy({
      by: ["cycleId"],
      where: { cycleId: { in: ids }, cycle: { userId } },
      _sum: { amount: true },
    });
    const paidByCycle = new Map(routines.map((row) => [row.cycleId, row._sum.actualAmount ?? 0]));
    const extrasByCycle = new Map(extras.map((row) => [row.cycleId, row._sum.amount ?? 0]));
    return createHistoryReport(cycles.map((cycle) => ({
      id: cycle.id,
      startsOn: dayKey(cycle.startsOn),
      endsOn: dayKey(cycle.endsOn),
      income: cycle.depositAmount,
      routineExpenses: paidByCycle.get(cycle.id) ?? 0,
      extraExpenses: extrasByCycle.get(cycle.id) ?? 0,
    })));
  }, { isolationLevel: "RepeatableRead" });
}

export function cycleHistory(userId: string) {
  return db.cycle.findMany({
    where: { userId },
    orderBy: { startsOn: "desc" },
    include: {
      _count: { select: { dailyTargets: true, extraExpenses: true } },
    },
  });
}
export function cycleDetail(userId: string, id: string) {
  return db.cycle.findFirst({
    where: { id, userId },
    include: {
      dailyTargets: {
        orderBy: [{ targetOn: "asc" }, { sortOrder: "asc" }, { id: "asc" }],
      },
      extraExpenses: { orderBy: [{ spentOn: "desc" }, { createdAt: "desc" }] },
    },
  });
}
