import { Prisma } from "@prisma/client";
import { db } from "../db";

/** Waktu catatan terakhir tiap pengguna. Yang belum pernah mencatat tidak dimasukkan. */
export async function lastRecords(userIds: string[]) {
  if (!userIds.length) return new Map<string, Date>();
  const ids = Prisma.join(userIds);
  const rows = await db.$queryRaw<{ userId: string; last: Date | null }[]>`
    SELECT userId, MAX(at) AS last FROM (
      SELECT c.userId, t.paidAt AS at FROM daily_targets t JOIN cycles c ON c.id = t.cycleId WHERE c.userId IN (${ids})
      UNION ALL
      SELECT c.userId, e.createdAt AS at FROM extra_expenses e JOIN cycles c ON c.id = e.cycleId WHERE c.userId IN (${ids})
      UNION ALL
      SELECT userId, createdAt AS at FROM saving_deposits WHERE userId IN (${ids})
    ) records GROUP BY userId`;
  return new Map(rows.flatMap(({ userId, last }) => (last ? [[userId, last] as const] : [])));
}
