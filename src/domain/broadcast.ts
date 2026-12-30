import { isKikiMood } from "./kiki-mood";

/** Notifikasi dari admin untuk pengguna yang menyalakan Pengingat Kiki. */
export const MAX_BROADCAST_TITLE = 60;
export const MAX_BROADCAST_BODY = 180;
/** Penyedia push menyimpan pesan selama ini jika perangkat sedang tidak terhubung. */
export const BROADCAST_TTL = 86_400;

/** Halaman yang dibuka saat notifikasi diketuk. Harus sama dengan daftar di public/sw.js. */
export const broadcastPages = [
  { path: "/beranda", label: "Beranda" },
  { path: "/hari-ini", label: "Hari ini" },
  { path: "/tabungan", label: "Tabungan" },
  { path: "/changelog", label: "Pembaruan" },
] as const;
export type BroadcastPage = (typeof broadcastPages)[number]["path"];

export function broadcastMessage(broadcast: { id: string; title: string; body: string; page: string; mood: string }) {
  return {
    title: broadcast.title, body: broadcast.body, url: broadcast.page, tag: `jatahin-kabar-${broadcast.id}`,
    mood: isKikiMood(broadcast.mood) ? broadcast.mood : "ready" as const,
  };
}

/** Alasan percobaan gagal, agar admin tahu langkah berikutnya. */
export function pushFailureReason(outcomes: readonly { status: string; statusCode?: number | null }[]) {
  const codes = outcomes.flatMap((outcome) => outcome.statusCode ?? []);
  if (codes.some((code) => [400, 401, 403].includes(code)))
    return `Layanan push menolak kunci server ini (kode ${codes[0]}). Biasanya VAPID di server berbeda dengan saat pengingat diaktifkan. Pakai kunci yang sama, atau nyalakan ulang Pengingat Kiki dari server ini.`;
  if (outcomes.length && outcomes.every((outcome) => outcome.status === "expired"))
    return "Langganan perangkatmu sudah tidak berlaku. Matikan lalu nyalakan lagi Pengingat Kiki di perangkat itu.";
  return codes.length
    ? `Layanan push sedang bermasalah (kode ${codes[0]}). Coba lagi sebentar.`
    : "Server belum bisa menghubungi layanan push. Periksa koneksi internet server, lalu coba lagi.";
}
