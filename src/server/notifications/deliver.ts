import { db } from "../db";
import { claimDelivery, eligibleSubscription } from "./delivery-queue";
import type { PushMessage, PushSender } from "./send-push";

/** Mengirim antrean secara paralel. `next` memberi pesan untuk saat itu, atau null jika waktunya sudah lewat. */
export async function deliverQueue(ids: readonly string[], { now, startedAt, send, workers = 5, next, retrySeconds }: {
  now: Date; startedAt: number; send: PushSender; workers?: number;
  next: (tick: Date, userId: string) => { message: PushMessage; ttl: number } | null;
  retrySeconds: (attempts: number, retryAfter: number) => number;
}) {
  const result = { accepted: 0, failed: 0, removed: 0, skipped: 0 };
  const deadline = startedAt + 20_000;
  let index = 0;
  async function work() {
    while (index < ids.length && Date.now() < deadline) {
      const tick = new Date(now.getTime() + Date.now() - startedAt);
      const id = ids[index++];
      const token = await claimDelivery(id, tick);
      if (!token) continue;
      const where = { id, claimToken: token };
      const delivery = await db.pushDelivery.findFirst({
        where: { ...where, subscription: eligibleSubscription(tick) },
        include: { subscription: true },
      });
      if (!delivery) {
        await db.pushDelivery.updateMany({ where, data: { status: "SKIPPED", leaseUntil: null } });
        result.skipped++;
        continue;
      }
      const outgoing = next(tick, delivery.subscription.userId);
      if (!outgoing) {
        await db.pushDelivery.updateMany({ where, data: { status: "SKIPPED", leaseUntil: null } });
        result.skipped++;
        continue;
      }
      let outcome;
      try { outcome = await send(delivery.subscription, outgoing.message, outgoing.ttl); }
      catch { outcome = { status: "retry" as const, statusCode: null }; }
      if (outcome.status === "expired") {
        await db.pushSubscription.deleteMany({ where: {
          id: delivery.subscription.id, updatedAt: delivery.subscription.updatedAt,
        } });
        result.removed++;
      } else if (outcome.status === "accepted") {
        await db.pushDelivery.updateMany({ where, data: { status: "SENT", sentAt: tick, leaseUntil: null, statusCode: 201 } });
        result.accepted++;
      } else {
        const seconds = retrySeconds(delivery.attempts, outcome.retryAfterSeconds ?? 0);
        await db.pushDelivery.updateMany({ where, data: {
          status: "FAILED", statusCode: outcome.statusCode, leaseUntil: null,
          nextAttemptAt: new Date(tick.getTime() + seconds * 1000),
        } });
        result.failed++;
      }
    }
  }
  await Promise.all(Array.from({ length: workers }, () => work()));
  return result;
}
