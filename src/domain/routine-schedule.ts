// Jadwal pengeluaran rutin: hari dalam seminggu (activeDaysMask, Senin = bit 0)
// atau tanggal tiap bulan (monthDaysMask, tanggal 1 = bit 0). Tepat satu yang
// terisi. Tanggal 29–31 jatuh di hari terakhir bulan yang lebih pendek.
export interface RoutineSchedule {
  activeDaysMask: number;
  monthDaysMask?: number;
}

export const WEEK_MASK_MAX = 127;
export const MONTH_MASK_MAX = 2 ** 31 - 1;

const WEEKDAY_SHORT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function isMonthly(schedule: RoutineSchedule) {
  return (schedule.monthDaysMask ?? 0) > 0;
}

export function validSchedule(schedule: RoutineSchedule) {
  const week = schedule.activeDaysMask;
  const month = schedule.monthDaysMask ?? 0;
  if (!Number.isInteger(week) || !Number.isInteger(month)) return false;
  return month > 0
    ? week === 0 && month <= MONTH_MASK_MAX
    : week >= 1 && week <= WEEK_MASK_MAX;
}

export function monthDaysFromMask(mask: number): number[] {
  const days: number[] = [];
  for (let day = 1; day <= 31; day++) if (mask & (2 ** (day - 1))) days.push(day);
  return days;
}

export function maskFromMonthDays(days: readonly number[]): number {
  return days.reduce((mask, day) => mask | 2 ** (day - 1), 0) >>> 0;
}

function lastDayOfMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
}

/** Apakah jadwal ini jatuh pada tanggal (UTC, tanpa jam) tersebut. */
export function occursOn(schedule: RoutineSchedule, date: Date): boolean {
  const month = schedule.monthDaysMask ?? 0;
  if (month > 0) {
    const day = date.getUTCDate();
    if (month & (2 ** (day - 1))) return true;
    // Hari terakhir bulan juga menampung tanggal yang tidak ada di bulan ini.
    const last = lastDayOfMonth(date);
    return day === last && monthDaysFromMask(month).some((chosen) => chosen > last);
  }
  return Boolean(schedule.activeDaysMask & (1 << ((date.getUTCDay() + 6) % 7)));
}

function joinWords(items: readonly string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} dan ${items.at(-1)}`;
}

/** Label singkat, mis. "Setiap hari", "Senin–Jumat", "Tiap tanggal 1 dan 15". */
export function scheduleLabel(schedule: RoutineSchedule): string {
  if (isMonthly(schedule))
    return `Tiap tanggal ${joinWords(monthDaysFromMask(schedule.monthDaysMask ?? 0).map(String))}`;
  const mask = schedule.activeDaysMask;
  if (mask === 127) return "Setiap hari";
  if (mask === 31) return "Senin–Jumat";
  if (mask === 96) return "Sabtu dan Minggu";
  return joinWords(WEEKDAY_SHORT.filter((_, index) => mask & (1 << index)));
}

/** Satuan anggaran: per hari untuk jadwal mingguan, per tanggal untuk bulanan. */
export function amountUnit(schedule: RoutineSchedule) {
  return isMonthly(schedule) ? "tanggal" : "hari";
}
