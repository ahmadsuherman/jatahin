import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { emailAudiences, type EmailAudience, type EmailGroup } from "../../domain/email-audience";
import { InputError } from "../../lib/action-result";
import { DAY_MS } from "../../lib/calendar";
import { db } from "../db";
import { groupWhere } from "../queries/users";
import { buildEmail, type EmailContent } from "./message";
import type { EmailSender } from "./transport";

const HISTORY_DAYS = 90, MAX_ATTEMPTS = 3, LEASE_MS = 120_000, WORKERS = 2;
const reachable = { deactivatedAt: null, emailOptOutAt: null } satisfies Prisma.UserWhereInput;

export function audienceWhere(audience: EmailGroup, now: Date): Prisma.UserWhereInput {
  if (audience === "semua") return reachable;
  if (audience === "belum-mulai") return { ...reachable, cycles: { none: {} } };
  return { AND: [reachable, groupWhere(audience, now)] };
}

export async function audienceCounts(now = new Date()) {
  const counts = await Promise.all(emailAudiences.map(({ id }) => db.user.count({ where: audienceWhere(id, now) })));
  return Object.fromEntries(emailAudiences.map(({ id }, index) => [id, counts[index]])) as Record<EmailGroup, number>;
}

/** `requestKey` membuat pengiriman ulang formulir yang sama tidak menjadi email kedua. */
export async function createCampaign({ requestKey, audience, userId, ...content }: EmailContent & {
  requestKey: string; audience: EmailAudience; userId?: string;
}, now = new Date()) {
  const existing = await db.emailCampaign.findUnique({ where: { requestKey }, select: { id: true } });
  if (existing) return existing.id;
  await db.emailCampaign.deleteMany({ where: { createdAt: { lt: new Date(now.getTime() - HISTORY_DAYS * DAY_MS) } } });
  if (audience === "satu" && !userId) throw new InputError("Pilih pengguna yang akan dikirimi email.");
  const users = await db.user.findMany({
    where: audience === "satu" ? { ...reachable, id: userId } : audienceWhere(audience, now), select: { id: true }, orderBy: { id: "asc" },
  });
  if (!users.length)
    throw new InputError(audience === "satu" ? "Pengguna ini nonaktif atau sudah berhenti menerima email." : "Tidak ada penerima di kelompok ini.");
  const { id } = await db.emailCampaign.create({
    data: { ...content, requestKey, audience, deliveries: { createMany: { data: users.map((user) => ({ userId: user.id })) } } },
    select: { id: true },
  });
  return id;
}

const ready = (now: Date): Prisma.EmailDeliveryWhereInput => ({
  attempts: { lt: MAX_ATTEMPTS }, OR: [{ status: "PENDING" }, { status: "SENDING", leaseUntil: { lte: now } }],
});

/** Aman dipanggil berulang: yang sudah menerima tidak dikirimi lagi. Berhenti lebih awal jika server email bermasalah. */
export async function dispatchCampaign(id: string, { send, origin, now = () => new Date(), budgetMs = 20_000 }: {
  send: EmailSender; origin: URL; now?: () => Date; budgetMs?: number;
}) {
  const deadline = Date.now() + budgetMs;
  const campaign = await db.emailCampaign.findUnique({ where: { id } });
  if (!campaign) throw new InputError("Email tidak ditemukan. Muat ulang halaman.");
  const queue = await db.emailDelivery.findMany({ where: { campaignId: id, ...ready(now()) }, select: { id: true }, orderBy: { id: "asc" } });
  let index = 0, accepted = 0, later = 0;
  let problem: string | null = null, stopped = false;

  async function work() {
    while (!stopped && index < queue.length && Date.now() < deadline) {
      const deliveryId = queue[index++].id, token = randomUUID(), at = now();
      const claim = await db.emailDelivery.updateMany({
        where: { id: deliveryId, ...ready(at) },
        data: { status: "SENDING", attempts: { increment: 1 }, claimToken: token, leaseUntil: new Date(at.getTime() + LEASE_MS) },
      });
      if (!claim.count) continue;
      const finish = (data: Prisma.EmailDeliveryUpdateManyMutationInput) =>
        db.emailDelivery.updateMany({ where: { id: deliveryId, claimToken: token }, data: { leaseUntil: null, ...data } });
      // Dibaca tepat sebelum dikirim, agar yang baru saja berhenti berlangganan atau dinonaktifkan tidak ikut.
      const user = await db.user.findFirst({
        where: { ...reachable, emailDeliveries: { some: { id: deliveryId } } }, select: { id: true, name: true, email: true },
      });
      if (!user) { await finish({ status: "SKIPPED" }); continue; }
      const outcome = await send(await buildEmail(campaign!, user, origin));
      if (outcome.status === "accepted") {
        accepted++; later = 0;
        await finish({ status: "SENT", sentAt: now() });
      } else if (outcome.status === "rejected") {
        await finish({ status: "FAILED" });
      } else {
        problem = outcome.reason;
        // Masalah di server email bukan kesalahan penerima, jadi jatah percobaannya dikembalikan.
        const down = outcome.status === "down";
        await finish({ status: "PENDING", ...(down && { attempts: { decrement: 1 } }) });
        if (down || ++later >= 3) stopped = true;
      }
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, work));
  const waiting = await db.emailDelivery.count({ where: { campaignId: id, ...unfinished } });
  return { accepted, waiting, problem: problem as string | null };
}
const unfinished = { status: { in: ["PENDING", "SENDING"] }, attempts: { lt: MAX_ATTEMPTS } } satisfies Prisma.EmailDeliveryWhereInput;

export async function recentCampaigns() {
  const campaigns = await db.emailCampaign.findMany({ orderBy: { createdAt: "desc" }, take: 20 });
  const ids = campaigns.map(({ id }) => id);
  const [states, waiting] = await Promise.all([
    db.emailDelivery.groupBy({ by: ["campaignId", "status"], where: { campaignId: { in: ids } }, _count: { _all: true } }),
    db.emailDelivery.groupBy({ by: ["campaignId"], where: { campaignId: { in: ids }, ...unfinished }, _count: { _all: true } }),
  ]);
  return campaigns.map((campaign) => {
    const own = states.filter((row) => row.campaignId === campaign.id);
    return {
      ...campaign,
      recipients: own.reduce((sum, row) => sum + row._count._all, 0),
      sent: own.find((row) => row.status === "SENT")?._count._all ?? 0,
      waiting: waiting.find((row) => row.campaignId === campaign.id)?._count._all ?? 0,
    };
  });
}

export async function setEmailOptOut(userId: string, optOut: boolean, now = new Date()) {
  await db.user.updateMany({
    where: { id: userId, emailOptOutAt: optOut ? null : { not: null } }, data: { emailOptOutAt: optOut ? now : null },
  });
}
