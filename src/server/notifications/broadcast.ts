import { BROADCAST_TTL, broadcastMessage, pushFailureReason, type BroadcastPage } from "../../domain/broadcast";
import type { KikiMood } from "../../domain/kiki-mood";
import { InputError } from "../../lib/action-result";
import { DAY_MS } from "../../lib/calendar";
import { db } from "../db";
import { deliverQueue } from "./deliver";
import { eligibleSubscription, readyDelivery, reminderUser } from "./delivery-queue";
import { sendPush, type PushSender } from "./send-push";

type Content = { title: string; body: string; page: BroadcastPage; mood: KikiMood };
type Options = { now?: Date; send?: PushSender };
const HISTORY_DAYS = 30;
const MAX_LISTED = 200;

export async function broadcastAudience(now = new Date()) {
  const where = eligibleSubscription(now);
  const active = { OR: where.OR };
  const reachable = { ...reminderUser, pushSubscriptions: { some: active } };
  const [devices, users, rows] = await Promise.all([
    db.pushSubscription.count({ where }),
    db.user.count({ where: reachable }),
    db.user.findMany({
      where: reachable, orderBy: [{ name: "asc" }, { email: "asc" }], take: MAX_LISTED,
      select: { id: true, name: true, email: true, _count: { select: { pushSubscriptions: { where: active } } } },
    }),
  ]);
  return { devices, users, people: rows.map(({ _count, ...user }) => ({ ...user, devices: _count.pushSubscriptions })) };
}

/** `requestKey` membuat pengiriman ulang formulir yang sama tidak menjadi notifikasi kedua. */
export async function createBroadcast({ requestKey, ...content }: Content & { requestKey: string }, now = new Date()) {
  const existing = await db.pushBroadcast.findUnique({ where: { requestKey }, select: { id: true } });
  if (existing) return existing.id;
  await db.pushBroadcast.deleteMany({ where: { createdAt: { lt: new Date(now.getTime() - HISTORY_DAYS * DAY_MS) } } });
  const devices = await db.pushSubscription.findMany({ where: eligibleSubscription(now), select: { id: true } });
  if (!devices.length) throw new InputError("Belum ada perangkat yang menyalakan Pengingat Kiki.");
  const broadcast = await db.pushBroadcast.create({
    data: {
      ...content, requestKey, devices: devices.length,
      deliveries: { createMany: { data: devices.map(({ id }) => ({ subscriptionId: id, nextAttemptAt: now })) } },
    },
    select: { id: true },
  });
  return broadcast.id;
}

/** Aman dipanggil berulang: perangkat yang sudah menerima tidak dikirimi lagi. */
export async function dispatchBroadcast(id: string, { now = new Date(), send = sendPush }: Options = {}) {
  const startedAt = Date.now();
  const broadcast = await db.pushBroadcast.findUnique({ where: { id } });
  if (!broadcast) throw new InputError("Notifikasi tidak ditemukan. Muat ulang halaman.");
  const queue = await db.pushDelivery.findMany({
    where: { broadcastId: id, ...readyDelivery(now) }, orderBy: { id: "asc" }, select: { id: true },
  });
  const outgoing = { message: broadcastMessage(broadcast), ttl: BROADCAST_TTL };
  const result = await deliverQueue(queue.map((item) => item.id), {
    now, startedAt, send, workers: 10, next: () => outgoing, retrySeconds: (_, retryAfter) => Math.min(3600, retryAfter),
  });
  if (result.accepted) await db.pushBroadcast.update({ where: { id }, data: { accepted: { increment: result.accepted } } });
  return { ...result, waiting: await db.pushDelivery.count({ where: { broadcastId: id, ...unfinished } }) };
}

const unfinished = { status: { in: ["PENDING", "SENDING", "FAILED"] as ("PENDING" | "SENDING" | "FAILED")[] }, attempts: { lt: 3 } };

export async function recentBroadcasts() {
  const rows = await db.pushBroadcast.findMany({
    orderBy: { createdAt: "desc" }, take: 20,
    include: { _count: { select: { deliveries: { where: unfinished } } } },
  });
  return rows.map(({ _count, ...row }) => ({ ...row, waiting: _count.deliveries }));
}

/** Percobaan ke perangkat admin sendiri, tanpa masuk riwayat. */
export async function sendTestPush(userId: string, content: Content, { now = new Date(), send = sendPush }: Options = {}) {
  const devices = await db.pushSubscription.findMany({ where: { userId, ...eligibleSubscription(now) } });
  if (!devices.length) throw new InputError("Nyalakan Pengingat Kiki di perangkatmu dulu untuk mencoba.");
  const message = broadcastMessage({ ...content, id: `uji-${now.getTime()}` });
  const results = await Promise.all(devices.map((device) => send(device, message, 600).catch(() => ({ status: "retry" as const, statusCode: null }))));
  const accepted = results.filter((result) => result.status === "accepted").length;
  if (!accepted) throw new InputError(pushFailureReason(results));
  return accepted;
}
