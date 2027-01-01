import type { Prisma } from "@prisma/client";
import { activityBounds, userGroups, type UserGroup } from "../../domain/user-activity";
import { db } from "../db";
import { lastRecords } from "./last-records";

const PAGE_SIZE = 20;

/** Sama dengan userGroup() di domain, dalam bentuk syarat database. */
export function groupWhere(group: UserGroup, now: Date): Prisma.UserWhereInput {
  const { active, idle } = activityBounds(now);
  if (group === "nonaktif") return { deactivatedAt: { not: null } };
  const lastActiveAt = { aktif: { gte: active }, jarang: { gte: idle, lt: active }, pasif: { lt: idle } }[group];
  return { deactivatedAt: null, lastActiveAt };
}

export async function groupCounts(now = new Date()) {
  const counts = await Promise.all(userGroups.map(({ id }) => db.user.count({ where: groupWhere(id, now) })));
  return Object.fromEntries(userGroups.map(({ id }, index) => [id, counts[index]])) as Record<UserGroup, number>;
}

export async function listUsers({ group, search, page }: { group?: UserGroup; search?: string; page: number }, now = new Date()) {
  const where: Prisma.UserWhereInput = {
    ...(group && groupWhere(group, now)),
    ...(search && { OR: [{ name: { contains: search } }, { email: { contains: search } }] }),
  };
  const total = await db.user.count({ where });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE)), current = Math.min(Math.max(1, page), pages);
  const rows = await db.user.findMany({
    where, orderBy: [{ lastActiveAt: "desc" }, { id: "asc" }], skip: (current - 1) * PAGE_SIZE, take: PAGE_SIZE,
    select: { id: true, name: true, email: true, lastActiveAt: true, deactivatedAt: true },
  });
  return { rows, total, pages, page: current };
}

/** Hanya jumlah dan waktu: nominal dan isi catatan pengguna tidak dibaca. */
export async function userDetail(id: string) {
  const user = await db.user.findUnique({
    where: { id },
    select: {
      id: true, name: true, email: true, createdAt: true, lastActiveAt: true, deactivatedAt: true, deactivatedReason: true,
      emailOptOutAt: true, dailyReminderEnabled: true,
      _count: { select: { cycles: true, pushSubscriptions: true, savingGoals: true } },
      emailDeliveries: { where: { status: "SENT" }, orderBy: { sentAt: "desc" }, take: 1, select: { sentAt: true, campaign: { select: { subject: true } } } },
    },
  });
  if (!user) return null;
  const { _count, emailDeliveries: [lastEmail], ...rest } = user;
  return { ...rest, counts: _count, lastEmail: lastEmail ?? null, lastRecordAt: (await lastRecords([id])).get(id) ?? null };
}
