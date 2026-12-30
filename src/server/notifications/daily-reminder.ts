import { Prisma } from "@prisma/client";
import { db } from "../db";
import { DAY_MS, parseDay, todayKey } from "../../lib/calendar";
import { reminderWindow, reminderMessage, retryDelaySeconds } from "../../domain/daily-reminder";
import { sendPush, type PushSender } from "./send-push";
import { deliverQueue } from "./deliver";
import { eligibleSubscription, queueDailyReminders, readyDelivery } from "./delivery-queue";

/** Hari sejak catatan terakhir tiap pengguna. Yang belum pernah mencatat tidak dimasukkan. */
async function idleDays(userIds: string[], day: Date) {
  if (!userIds.length) return new Map<string, number>();
  const ids = Prisma.join(userIds);
  const rows = await db.$queryRaw<{ userId: string; last: Date | null }[]>`
    SELECT userId, MAX(at) AS last FROM (
      SELECT c.userId, t.paidAt AS at FROM daily_targets t JOIN cycles c ON c.id = t.cycleId WHERE c.userId IN (${ids})
      UNION ALL
      SELECT c.userId, e.createdAt AS at FROM extra_expenses e JOIN cycles c ON c.id = e.cycleId WHERE c.userId IN (${ids})
      UNION ALL
      SELECT userId, createdAt AS at FROM saving_deposits WHERE userId IN (${ids})
    ) records GROUP BY userId`;
  return new Map(rows.flatMap(({ userId, last }) =>
    last ? [[userId, Math.max(0, Math.round((day.getTime() - parseDay(todayKey(last)).getTime()) / DAY_MS))] as const] : []));
}

export async function dispatchDailyReminders({ now = new Date(), send = sendPush }: { now?: Date; send?: PushSender } = {}) {
  const startedAt = Date.now();
  const window = reminderWindow(now);
  if (!window) return { queued: 0, accepted: 0, failed: 0, removed: 0, skipped: 0, outsideWindow: true };
  const day = parseDay(window.day);
  const queued = await queueDailyReminders(day, now);
  const candidates = await db.pushDelivery.findMany({
    where: { reminderOn: day, ...readyDelivery(now), subscription: eligibleSubscription(now) },
    orderBy: [{ nextAttemptAt: "asc" }, { id: "asc" }], take: 100,
    select: { id: true, subscription: { select: { userId: true } } },
  });
  const idle = await idleDays([...new Set(candidates.map(({ subscription }) => subscription.userId))], day);
  const result = await deliverQueue(candidates.map(({ id }) => id), {
    now, startedAt, send,
    next: (tick, userId) => {
      const current = reminderWindow(tick);
      return current && { message: reminderMessage(current.day, idle.get(userId)), ttl: current.ttl };
    },
    retrySeconds: (attempts, retryAfter) => Math.min(86400, Math.max(retryDelaySeconds(attempts), retryAfter)),
  });
  return { queued, ...result, outsideWindow: false };
}
