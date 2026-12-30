import type { AnnouncementStatus } from "./announcements";

export const eventScenes = [
  { id: "tahun-baru", label: "Tahun baru" },
  { id: "imlek", label: "Imlek" },
  { id: "ramadan", label: "Ramadan" },
  { id: "idulfitri", label: "Idulfitri" },
  { id: "kemerdekaan", label: "Kemerdekaan" },
  { id: "natal", label: "Natal" },
  { id: "perayaan", label: "Perayaan" },
] as const;
export type EventScene = (typeof eventScenes)[number]["id"];
export const isEventScene = (value: string): value is EventScene => eventScenes.some(({ id }) => id === value);

export const MAX_GREETING_LENGTH = 60;

/** Tanggal memakai "YYYY-MM-DD" (WIB); `endsOn` ikut dihitung. */
export interface EventPeriod { startsOn: string; endsOn: string; yearly: boolean }
export interface EventRow extends EventPeriod { scene: string; greeting: string; published: boolean }
export interface FestiveEvent { scene: EventScene; greeting: string; year: number }

/** Tanggal yang sama `years` tahun kemudian; 29 Februari menjadi 28 pada tahun biasa. */
function shiftYear(day: string, years: number): string {
  const year = Number(day.slice(0, 4)) + years;
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  return `${year}${day.slice(4) === "-02-29" && !leap ? "-02-28" : day.slice(4)}`;
}

/** Acara tahunan harus selesai sebelum tanggal mulainya terulang. */
export const fitsInYear = ({ startsOn, endsOn }: Pick<EventPeriod, "startsOn" | "endsOn">) => endsOn < shiftYear(startsOn, 1);

/** Giliran yang sedang berjalan atau berikutnya. Untuk acara sekali, selalu rentang aslinya. */
export function eventOccurrence({ startsOn, endsOn, yearly }: EventPeriod, today: string): { from: string; until: string } {
  let years = yearly ? Math.max(0, Number(today.slice(0, 4)) - Number(endsOn.slice(0, 4))) : 0;
  if (yearly && shiftYear(endsOn, years) < today) years += 1;
  return { from: shiftYear(startsOn, years), until: shiftYear(endsOn, years) };
}

export function eventStatus(event: EventPeriod & { published: boolean }, today: string): AnnouncementStatus {
  const { from, until } = eventOccurrence(event, today);
  if (until < today) return "selesai";
  if (!event.published) return "dijeda";
  return from > today ? "terjadwal" : "tayang";
}

/** Tahun diambil dari hari terakhir. Tahun baru yang berakhir di Desember tetap menyambut tahun berikutnya. */
export function describeEvent(scene: EventScene, greeting: string, until: string): FestiveEvent {
  const year = Number(until.slice(0, 4)) + (scene === "tahun-baru" && until.slice(5, 7) === "12" ? 1 : 0);
  return { scene, year, greeting: greeting.replaceAll("{tahun}", String(year)).replaceAll("{ke}", String(year - 1945)) };
}

/** Acara yang tampil pada tanggal WIB `today`. Jika beberapa bertemu, yang paling baru dimulai yang tampil. */
export function currentEvent(rows: readonly EventRow[], today: string): FestiveEvent | null {
  let best: { from: string; event: FestiveEvent } | null = null;
  for (const row of rows) {
    if (!isEventScene(row.scene) || eventStatus(row, today) !== "tayang") continue;
    const { from, until } = eventOccurrence(row, today);
    if (!best || from > best.from) best = { from, event: describeEvent(row.scene, row.greeting, until) };
  }
  return best?.event ?? null;
}
