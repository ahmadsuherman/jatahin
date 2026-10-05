import { createHash } from "node:crypto";
import { InputError } from "../../lib/action-result";
import { db } from "../db";
import { userTransaction } from "../transaction";
import type { PushSubscriptionData } from "../../features/notifications/schema";

const hashEndpoint = (endpoint: string) => createHash("sha256").update(endpoint).digest("hex");

export async function savePushSubscription(userId: string, deviceHash: string, data: PushSubscriptionData) {
  if (data.expirationTime && data.expirationTime <= Date.now())
    throw new InputError("Langganan notifikasi sudah kedaluwarsa. Aktifkan kembali.");
  return userTransaction(userId, async (tx) => {
    const endpointHash = hashEndpoint(data.endpoint);
    const previous = await tx.pushSubscription.findUnique({ where: { endpointHash } });
    if (previous && previous.userId !== userId &&
        (previous.p256dh !== data.keys.p256dh || previous.auth !== data.keys.auth))
      throw new InputError("Langganan perangkat tidak dapat digunakan.");
    if (previous && (previous.userId !== userId || previous.deviceHash !== deviceHash))
      await tx.pushSubscription.delete({ where: { id: previous.id } });
    const current = await tx.pushSubscription.findUnique({ where: { deviceHash } });
    if (current && (current.userId !== userId || current.endpointHash !== endpointHash))
      await tx.pushSubscription.delete({ where: { id: current.id } });
    const existing = await tx.pushSubscription.findUnique({ where: { deviceHash } });
    if (!existing && await tx.pushSubscription.count({ where: { userId } }) >= 10)
      throw new InputError("Maksimal 10 perangkat. Lepaskan perangkat lama sebelum menambah yang baru.");
    const values = {
      userId, deviceHash, endpointHash, endpoint: data.endpoint,
      p256dh: data.keys.p256dh, auth: data.keys.auth,
      expiresAt: data.expirationTime ? new Date(data.expirationTime) : null,
    };
    const subscription = await tx.pushSubscription.upsert({
      where: { deviceHash }, create: values, update: values,
    });
    await tx.user.update({ where: { id: userId }, data: { dailyReminderEnabled: true } });
    return subscription;
  });
}

export async function disableDailyReminder(userId: string) {
  await userTransaction(userId, async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { dailyReminderEnabled: false } });
    await tx.pushSubscription.deleteMany({ where: { userId } });
  });
}

export async function detachPushDevice(userId: string, deviceHash: string | null) {
  if (deviceHash) await db.pushSubscription.deleteMany({ where: { userId, deviceHash } });
}
