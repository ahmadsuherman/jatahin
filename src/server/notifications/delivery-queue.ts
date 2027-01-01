import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { db } from "../db";

export const reminderUser = { dailyReminderEnabled: true, deactivatedAt: null } satisfies Prisma.UserWhereInput;

export function eligibleSubscription(now: Date): Prisma.PushSubscriptionWhereInput {
  return { user: reminderUser, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] };
}

export function readyDelivery(now: Date): Prisma.PushDeliveryWhereInput {
  return {
    attempts: { lt: 3 },
    OR: [
      { status: { in: ["PENDING", "FAILED"] }, nextAttemptAt: { lte: now } },
      { status: "SENDING", leaseUntil: { lte: now } },
    ],
  };
}

export async function queueDailyReminders(day: Date, now: Date) {
  await db.pushSubscription.deleteMany({ where: { expiresAt: { lte: now } } });
  await db.pushDelivery.deleteMany({ where: { reminderOn: { lt: new Date(day.getTime() - 7 * 86_400_000) } } });
  const devices = await db.pushSubscription.findMany({
    where: { ...eligibleSubscription(now), deliveries: { none: { reminderOn: day } } },
    select: { id: true }, orderBy: { id: "asc" }, take: 100,
  });
  const queued = await db.pushDelivery.createMany({
    data: devices.map((device) => ({ subscriptionId: device.id, reminderOn: day, nextAttemptAt: now })),
    skipDuplicates: true,
  });
  return queued.count;
}

export async function claimDelivery(id: string, now: Date) {
  const token = randomUUID();
  const result = await db.pushDelivery.updateMany({
    where: { id, ...readyDelivery(now), subscription: eligibleSubscription(now) },
    data: { status: "SENDING", attempts: { increment: 1 }, claimToken: token, leaseUntil: new Date(now.getTime() + 60_000) },
  });
  return result.count === 1 ? token : null;
}
