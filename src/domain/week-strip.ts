import { DAY_MS, dayKey, parseDay } from "../lib/calendar";

export type DayStatus = "outside" | "empty" | "done" | "missed" | "open";
export interface WeekDay {
  date: string;
  paid: number;
  total: number;
  status: DayStatus;
}
interface WeekInput {
  selected: string;
  today: string;
  startsOn: string;
  /** Hari pertama setelah periode berakhir. */
  endsOn: string;
  targets: readonly { date: string; paid: boolean }[];
}

const shift = (date: string, days: number) => dayKey(new Date(parseDay(date).getTime() + days * DAY_MS));

/** Tanggal dari URL hanya dipakai jika sah dan berada di dalam periode. */
export function selectedDay(value: unknown, period: { today: string; startsOn: string; endsOn: string }): string {
  if (typeof value !== "string" || value < period.startsOn || value >= period.endsOn) return period.today;
  try {
    return dayKey(parseDay(value));
  } catch {
    return period.today;
  }
}

/** Satu minggu (Senin–Minggu) di sekitar hari terpilih, beserta tujuan minggu sebelum dan sesudahnya. */
export function weekStrip({ selected, today, startsOn, endsOn, targets }: WeekInput) {
  const monday = shift(selected, -((parseDay(selected).getUTCDay() + 6) % 7));
  const lastDay = shift(endsOn, -1);
  const days = Array.from({ length: 7 }, (_, index): WeekDay => {
    const date = shift(monday, index);
    const items = targets.filter((target) => target.date === date);
    const paid = items.filter((target) => target.paid).length;
    const status: DayStatus =
      date < startsOn || date > lastDay ? "outside"
      : !items.length ? "empty"
      : paid === items.length ? "done"
      : date < today ? "missed"
      : "open";
    return { date, paid, total: items.length, status };
  });
  const before = shift(selected, -7);
  const after = shift(selected, 7);
  return {
    days,
    previous: monday > startsOn ? (before < startsOn ? startsOn : before) : null,
    next: days[6].date < lastDay ? (after > lastDay ? lastDay : after) : null,
  };
}
