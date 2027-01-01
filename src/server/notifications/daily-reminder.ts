import { db } from "../db";
import { DAY_MS, parseDay, todayKey } from "../../lib/calendar";
import { reminderWindow, reminderMessage, retryDelaySeconds } from "../../domain/daily-reminder";
import { lastRecords } from "../queries/last-records";
import { sendPush, type PushSender } from "./send-push";
import { deliverQueue } from "./deliver";
import { eligibleSubscription, queueDailyReminders, readyDelivery } from "./delivery-queue";

/** Hari sejak catatan terakhir tiap pengguna. Yang belum pernah mencatat tidak dimasukkan. */
async function idleDays(userIds: string[], day: Date) {
  return new Map(Array.from(await lastRecords(userIds), ([userId, last]) =>
    [userId, Math.max(0, Math.round((day.getTime() - parseDay(todayKey(last)).getTime()) / DAY_MS))] as const));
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
