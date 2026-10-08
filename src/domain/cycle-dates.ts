import { DAY_MS, parseDay } from "../lib/calendar";
export function cycleDayCount(start: string, end: string): number {
  return (parseDay(end).getTime() - parseDay(start).getTime()) / DAY_MS;
}
