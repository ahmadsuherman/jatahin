import { db } from "../db";
import { parseDay } from "../../lib/calendar";
import { reminderWindow, reminderMessage, retryDelaySeconds } from "../../domain/daily-reminder";
import { sendPush, type PushSender } from "./send-push";
import { claimDelivery, eligibleSubscription, queueDailyReminders, readyDelivery } from "./delivery-queue";

export async function dispatchDailyReminders({ now = new Date(), send = sendPush }: { now?: Date; send?: PushSender } = {}) {
  const startedAt = Date.now();
  const result = { queued: 0, accepted: 0, failed: 0, removed: 0, skipped: 0, outsideWindow: false };
  const window = reminderWindow(now);
  if (!window) return { ...result, outsideWindow: true };
  const day = parseDay(window.day);
  result.queued = await queueDailyReminders(day, now);
  const candidates = await db.pushDelivery.findMany({
    where: { reminderOn: day, ...readyDelivery(now), subscription: eligibleSubscription(now) },
    orderBy: [{ nextAttemptAt: "asc" }, { id: "asc" }], take: 100,
    select: { id: true },
  });
  const deadline = startedAt + 20_000;
  let index = 0;
  async function work() {
    while (index < candidates.length && Date.now() < deadline) {
      const tick = new Date(now.getTime() + Date.now() - startedAt);
      const currentWindow = reminderWindow(tick);
      if (!currentWindow) break;
      const candidate = candidates[index++];
      const token = await claimDelivery(candidate.id, tick);
      if (!token) continue;
      const delivery = await db.pushDelivery.findFirst({
        where: { id: candidate.id, claimToken: token, subscription: eligibleSubscription(tick) },
        include: { subscription: true },
      });
      if (!delivery) {
        await db.pushDelivery.updateMany({ where: { id: candidate.id, claimToken: token }, data: { status: "SKIPPED", leaseUntil: null } });
        result.skipped++;
        continue;
      }
      let outcome;
      try { outcome = await send(delivery.subscription, reminderMessage(currentWindow.day), currentWindow.ttl); }
      catch { outcome = { status: "retry" as const, statusCode: null }; }
      const where = { id: candidate.id, claimToken: token };
      if (outcome.status === "expired") {
        await db.pushSubscription.deleteMany({ where: {
          id: delivery.subscription.id, updatedAt: delivery.subscription.updatedAt,
        } });
        result.removed++;
      } else if (outcome.status === "accepted") {
        await db.pushDelivery.updateMany({ where, data: { status: "SENT", sentAt: tick, leaseUntil: null, statusCode: 201 } });
        result.accepted++;
      } else {
        const seconds = Math.max(retryDelaySeconds(delivery.attempts), outcome.retryAfterSeconds ?? 0);
        await db.pushDelivery.updateMany({ where, data: {
          status: "FAILED", statusCode: outcome.statusCode, leaseUntil: null,
          nextAttemptAt: new Date(tick.getTime() + Math.min(86400, seconds) * 1000),
        } });
        result.failed++;
      }
    }
  }
  await Promise.all(Array.from({ length: 5 }, () => work()));
  return result;
}
