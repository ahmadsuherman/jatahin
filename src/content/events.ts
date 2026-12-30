export type EventId = "tahun-baru" | "imlek" | "ramadan" | "idulfitri" | "kemerdekaan" | "natal";

interface EventSchedule {
  id: EventId;
  greeting: (year: number) => string;
  /** Rentang tiap tahun "MM-DD", atau tanggal khusus per tahun "YYYY-MM-DD". Kedua ujungnya ikut dihitung. */
  ranges: readonly (readonly [from: string, until: string])[];
}

/**
 * Hiasan hari besar di Beranda. Jika dua acara bertemu, yang ditulis lebih dulu yang tampil.
 * Tanggal Imlek, Ramadan, dan Idulfitri berubah tiap tahun, jadi tambahkan rentang tahun berikutnya di sini.
 * Ramadan dan Idulfitri 2027 masih perkiraan; sesuaikan setelah sidang isbat.
 */
export const eventSchedules: readonly EventSchedule[] = [
  { id: "tahun-baru", greeting: (year) => `Selamat Tahun Baru ${year}`, ranges: [["12-28", "12-31"], ["01-01", "01-03"]] },
  { id: "natal", greeting: () => "Selamat Hari Natal", ranges: [["12-24", "12-26"]] },
  { id: "kemerdekaan", greeting: (year) => `Dirgahayu Indonesia ke-${year - 1945}`, ranges: [["08-14", "08-18"]] },
  { id: "imlek", greeting: () => "Selamat Tahun Baru Imlek", ranges: [["2027-02-05", "2027-02-07"]] },
  { id: "ramadan", greeting: () => "Selamat menjalankan ibadah puasa", ranges: [["2027-02-08", "2027-03-09"]] },
  { id: "idulfitri", greeting: () => "Selamat Hari Raya Idulfitri", ranges: [["2027-03-10", "2027-03-16"]] },
];

export interface FestiveEvent { id: EventId; greeting: string; year: number }

function describe(schedule: EventSchedule, today: string): FestiveEvent {
  // Akhir Desember sudah menyambut tahun berikutnya.
  const year = Number(today.slice(0, 4)) + (schedule.id === "tahun-baru" && today.slice(5, 7) === "12" ? 1 : 0);
  return { id: schedule.id, greeting: schedule.greeting(year), year };
}

/** Acara pada tanggal WIB `today`. `preview` memaksa satu acara untuk dilihat lebih awal. */
export function eventFor(today: string, preview?: string): FestiveEvent | null {
  const schedule = eventSchedules.find(({ id }) => id === preview) ??
    eventSchedules.find(({ ranges }) => ranges.some(([from, until]) => {
      const day = from.length === 5 ? today.slice(5) : today;
      return day >= from && day <= until;
    }));
  return schedule ? describe(schedule, today) : null;
}
