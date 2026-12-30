export const MAX_ANNOUNCEMENT_LENGTH = 280;
export const announcementCookie = "jatahin-pengumuman";

export interface AnnouncementPeriod {
  published: boolean;
  startsAt: Date | string;
  endsAt: Date | string;
}
export interface AnnouncementRow extends AnnouncementPeriod {
  id: string;
  text: string;
  urgent: boolean;
  revision: number;
}
/** `key` ikut berubah saat isi diganti, jadi pengumuman baru tampil lagi bagi yang sudah menutup versi lama. */
export interface AnnouncementItem {
  key: string;
  text: string;
  urgent: boolean;
}

export type AnnouncementStatus = "tayang" | "terjadwal" | "dijeda" | "selesai";
export function announcementStatus(item: AnnouncementPeriod, now: Date): AnnouncementStatus {
  if (now >= new Date(item.endsAt)) return "selesai";
  if (!item.published) return "dijeda";
  return now < new Date(item.startsAt) ? "terjadwal" : "tayang";
}

/** Pengumuman yang tampil saat ini, tanpa yang sudah ditutup di perangkat (`closed` adalah isi cookie). */
export function activeAnnouncements(list: readonly AnnouncementRow[], now: Date, closed?: string): AnnouncementItem[] {
  const hidden = new Set((closed ?? "").split("."));
  return list
    .filter((item) => announcementStatus(item, now) === "tayang")
    .map(({ id, revision, text, urgent }) => ({ key: `${id}-${revision}`, text, urgent }))
    .filter((item) => !hidden.has(item.key));
}

const WIB = 7 * 3_600_000;
/** Isi input datetime-local ("2027-01-01T08:00") dibaca sebagai WIB. Null jika bukan waktu yang sah. */
export function parseWib(value: string): Date | null {
  if (!/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+07:00`);
  return !Number.isNaN(date.getTime()) && wibInput(date) === value ? date : null;
}
export function wibInput(date: Date): string {
  return new Date(date.getTime() + WIB).toISOString().slice(0, 16);
}

/** Hanya satu akun. Tanpa ADMIN_EMAIL, tidak ada yang menjadi admin. */
export function isAdminEmail(email: string, configured: string | undefined): boolean {
  const admin = configured?.trim().toLowerCase();
  return Boolean(admin) && email.trim().toLowerCase() === admin;
}
