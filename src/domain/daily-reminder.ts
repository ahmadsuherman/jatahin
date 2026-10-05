import { todayKey } from "../lib/calendar";

export function reminderWindow(now: Date) {
  if (!Number.isFinite(now.getTime())) throw new Error("Waktu tidak valid.");
  const day = todayKey(now);
  const startsAt = new Date(`${day}T12:00:00+07:00`);
  const expiresAt = new Date(startsAt.getTime() + 3_600_000);
  if (now < startsAt || now >= expiresAt) return null;
  return {
    day,
    expiresAt,
    ttl: Math.max(1, Math.floor((expiresAt.getTime() - now.getTime()) / 1000)),
  };
}

export function reminderMessage(day: string) {
  return {
    title: "Waktunya cek jatah hari ini",
    body: "Kiki mengingatkan: yuk, cek pengeluaran hari ini. Satu catatan kecil, jatah lebih teratur.",
    url: "/hari-ini",
    tag: `jatahin-daily-${day}`,
  };
}

export function retryDelaySeconds(attempt: number) {
  return Math.min(900, 300 * Math.max(1, attempt));
}
