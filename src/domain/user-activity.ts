import { DAY_MS, parseDay, todayKey } from "../lib/calendar";

/** Batas hari sejak terakhir memakai Jatahin. */
export const ACTIVE_DAYS = 7, IDLE_DAYS = 30;

export const userGroups = [
  { id: "aktif", label: "Aktif", hint: `${ACTIVE_DAYS} hari terakhir` },
  { id: "jarang", label: "Jarang aktif", hint: `${ACTIVE_DAYS + 1}–${IDLE_DAYS} hari lalu` },
  { id: "pasif", label: "Tidak aktif", hint: `Lebih dari ${IDLE_DAYS} hari` },
  { id: "nonaktif", label: "Dinonaktifkan", hint: "Tidak bisa masuk" },
] as const;
export type UserGroup = (typeof userGroups)[number]["id"];
export const isUserGroup = (value: unknown): value is UserGroup => userGroups.some(({ id }) => id === value);

/** Dihitung per tanggal WIB: aktif mulai awal hari ke-7 yang lalu, dan seterusnya. */
export function activityBounds(now: Date) {
  const midnight = parseDay(todayKey(now)).getTime() - 7 * 3_600_000;
  return { active: new Date(midnight - ACTIVE_DAYS * DAY_MS), idle: new Date(midnight - IDLE_DAYS * DAY_MS) };
}

export function userGroup({ lastActiveAt, deactivatedAt }: { lastActiveAt: Date; deactivatedAt: Date | null }, now: Date): UserGroup {
  if (deactivatedAt) return "nonaktif";
  const { active, idle } = activityBounds(now);
  return lastActiveAt >= active ? "aktif" : lastActiveAt >= idle ? "jarang" : "pasif";
}

/** "Hari ini", "Kemarin", "12 hari lalu", "3 bulan lalu". */
export function sinceLabel(date: Date, now: Date): string {
  const days = Math.max(0, Math.round((parseDay(todayKey(now)).getTime() - parseDay(todayKey(date)).getTime()) / DAY_MS));
  if (days === 0) return "Hari ini";
  if (days === 1) return "Kemarin";
  if (days < 60) return `${days} hari lalu`;
  return days < 730 ? `${Math.floor(days / 30)} bulan lalu` : `${Math.floor(days / 365)} tahun lalu`;
}
