import { db } from "../db";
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
