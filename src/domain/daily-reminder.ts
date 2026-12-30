import { todayKey } from "../lib/calendar";
import type { KikiMood } from "./kiki-mood";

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

/** `idle` = hari sejak catatan terakhir. Tanpa data itu, pesannya pengingat biasa. */
export function reminderMessage(day: string, idle?: number) {
  const mood: Extract<KikiMood, "ready" | "happy" | "waiting" | "sad"> = idle === undefined ? "ready" : idle >= 3 ? "sad" : idle === 2 ? "waiting" : idle === 0 ? "happy" : "ready";
  const [title, body] = {
    ready: ["Waktunya cek jatah hari ini", "Kiki mengingatkan: yuk, cek pengeluaran hari ini. Satu catatan kecil, jatah lebih teratur."],
    happy: ["Kiki senang kamu rajin", "Hari ini sudah ada catatan. Kalau ada pengeluaran lagi, tinggal tambahkan."],
    waiting: ["Kiki menunggu catatanmu", "Kemarin belum ada yang dicatat. Yuk, mampir sebentar dan lengkapi."],
    sad: ["Kiki kangen kamu", "Sudah beberapa hari belum ada catatan. Satu saja dulu, Kiki langsung ceria lagi."],
  }[mood];
  return { title, body, url: "/hari-ini", tag: `jatahin-daily-${day}`, mood };
}

export function retryDelaySeconds(attempt: number) {
  return Math.min(900, 300 * Math.max(1, attempt));
}
