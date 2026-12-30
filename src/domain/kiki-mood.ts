/** Ekspresi Kiki. Nama ini juga dipakai untuk gambar notifikasi di public/icons/kiki. */
export const kikiMoods = [
  { id: "ready", label: "Biasa" },
  { id: "happy", label: "Senang" },
  { id: "proud", label: "Bangga" },
  { id: "love", label: "Sayang" },
  { id: "party", label: "Pesta" },
  { id: "waiting", label: "Menunggu" },
  { id: "sad", label: "Sedih" },
  { id: "worried", label: "Cemas" },
  { id: "sleepy", label: "Mengantuk" },
  { id: "eating", label: "Makan" },
  { id: "full", label: "Kenyang" },
] as const;
export type KikiMood = (typeof kikiMoods)[number]["id"];
export const isKikiMood = (value: string): value is KikiMood => kikiMoods.some(({ id }) => id === value);

/** Setelah sekian hari tanpa catatan, Kiki menunggu lalu sedih. */
const WAITING_DAYS = 2, SAD_DAYS = 3;
const PROUD_STREAK = 7;

export interface KikiActivity {
  /** Hari sejak catatan terakhir; 0 berarti hari ini. */
  idle: number;
  /** Hari berturut-turut dengan catatan, sampai hari ini atau kemarin. */
  streak: number;
}

/** `days` berisi hari dengan catatan ("YYYY-MM-DD"); `since` dipakai jika belum ada catatan. */
export function kikiActivity(days: Iterable<string>, today: string, since: string): KikiActivity {
  const at = (day: string) => Date.parse(`${day}T00:00:00Z`) / 86_400_000;
  const recorded = new Set(Array.from(days, at).filter((day) => day <= at(today)));
  const last = recorded.size ? Math.max(...recorded) : at(since);
  const idle = Math.max(0, at(today) - last);
  let streak = 0;
  if (idle <= 1) while (recorded.has(last - streak)) streak++;
  return { idle, streak };
}

export interface KikiMessage { mood: KikiMood; title: string; description: string }

/** Suasana Kiki di Beranda. Yang paling perlu diperhatikan didahulukan. */
export function homeMood({ activity, hour, paid, total, balance, overTarget, event }: {
  activity: KikiActivity; hour: number; paid: number; total: number; balance: number; overTarget: boolean; event: boolean;
}): KikiMessage {
  const { idle, streak } = activity;
  if (idle >= SAD_DAYS)
    return { mood: "sad", title: "Kiki kangen kamu.", description: `Sudah ${idle} hari belum ada catatan. Satu saja dulu, Kiki langsung ceria lagi.` };
  if (balance < 0)
    return { mood: "worried", title: "Kiki agak cemas.", description: "Jatah periode ini sudah terlewati. Yuk, tahan dulu yang belum perlu." };
  if (overTarget)
    return { mood: "full", title: "Wah, Kiki kekenyangan.", description: "Pengeluaran hari ini melewati target. Besok kita atur lagi." };
  if (idle >= WAITING_DAYS)
    return { mood: "waiting", title: "Kiki menunggu catatanmu.", description: "Kemarin belum ada yang dicatat. Ada yang terlewat?" };
  if (streak >= PROUD_STREAK)
    return { mood: "proud", title: `${streak} hari berturut-turut!`, description: "Kamu rajin mencatat. Kiki bangga sekali." };
  if (total > 0 && paid === total)
    return { mood: "happy", title: "Beres semua hari ini.", description: "Semua pengeluaran rutin sudah dicatat. Kiki senang." };
  if (hour >= 21 || hour < 5)
    return { mood: "sleepy", title: "Kiki mulai mengantuk.", description: paid < total ? "Catat sisanya sebentar, lalu istirahat." : "Istirahat dulu, besok kita lanjut." };
  if (event)
    return { mood: "party", title: "Kiki ikut merayakan!", description: "Rayakan secukupnya, jatah tetap aman." };
  return total > paid
    ? { mood: "ready", title: `Tinggal ${total - paid} lagi hari ini.`, description: "Satu centang, satu suap untuk Kiki." }
    : { mood: "ready", title: "Kiki siap menemanimu.", description: "Ada pengeluaran? Catat langsung, mumpung masih ingat." };
}
