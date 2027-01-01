/** Kelompok penerima email. Akun nonaktif dan yang berhenti menerima email tidak pernah ikut. */
export const emailAudiences = [
  { id: "pasif", label: "Tidak aktif" },
  { id: "jarang", label: "Jarang aktif" },
  { id: "aktif", label: "Aktif" },
  { id: "belum-mulai", label: "Belum buat jatah" },
  { id: "semua", label: "Semua" },
] as const;
export type EmailGroup = (typeof emailAudiences)[number]["id"];
/** "satu" dipakai untuk email ke seorang pengguna dari halaman Pengguna. */
export type EmailAudience = EmailGroup | "satu";
export const isEmailGroup = (value: unknown): value is EmailGroup => emailAudiences.some(({ id }) => id === value);
export const audienceLabel = (value: string) => emailAudiences.find(({ id }) => id === value)?.label ?? "Satu pengguna";
