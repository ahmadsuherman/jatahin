import { isValid, parseISO } from "date-fns";
export function parseDay(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
    throw new Error("Tanggal tidak valid.");
  const parsed = parseISO(value);
  if (!isValid(parsed)) throw new Error("Tanggal tidak valid.");
  const date = new Date(`${value}T00:00:00.000Z`);
  if (date.toISOString().slice(0, 10) !== value)
    throw new Error("Tanggal tidak valid.");
  return date;
}
export function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}
export function todayKey(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) =>
    parts.find((value) => value.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}
export function displayDay(date: Date | string, weekday = false): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(weekday ? { weekday: "long" as const } : {}),
  }).format(typeof date === "string" ? parseDay(date) : date);
}
export const DAY_MS = 86_400_000;
/** Rentang ringkas "16 Des 2026 – 14 Jan 2027"; `endsOn` eksklusif seperti Cycle.endsOn. */
export function displayRange(startsOn: string, endsOn: string): string {
  const last = new Date(parseDay(endsOn).getTime() - DAY_MS);
  const format = (date: Date, year: boolean) =>
    new Intl.DateTimeFormat("id-ID", {
      timeZone: "UTC",
      day: "numeric",
      month: "short",
      ...(year ? { year: "numeric" as const } : {}),
    }).format(date);
  const start = parseDay(startsOn);
  return `${format(start, start.getUTCFullYear() !== last.getUTCFullYear())} – ${format(last, true)}`;
}
