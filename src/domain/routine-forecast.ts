import { DAY_MS, dayKey, parseDay } from "../lib/calendar";
import { occursOn, type RoutineSchedule } from "./routine-schedule";

export const FORECAST_DAYS = 30;

/** Perkiraan pengeluaran rutin: rincian 7 hari dan total 30 hari, mulai hari ini. */
export function routineForecast(
  routines: readonly (RoutineSchedule & { plannedAmount: number })[],
  today: string,
) {
  const start = parseDay(today).getTime();
  const days = Array.from({ length: FORECAST_DAYS }, (_, offset) => {
    const date = new Date(start + offset * DAY_MS);
    const due = routines.filter((routine) => occursOn(routine, date));
    return { date: dayKey(date), count: due.length, total: due.reduce((sum, routine) => sum + routine.plannedAmount, 0) };
  });
  return { week: days.slice(0, 7), total: days.reduce((sum, day) => sum + day.total, 0) };
}
