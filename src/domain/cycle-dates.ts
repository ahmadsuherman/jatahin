import { DAY_MS, parseDay } from "../lib/calendar";
export function nextPayday(start: string, payday: number): string {
  if (!Number.isInteger(payday) || payday < 1 || payday > 31)
    throw new Error("Tanggal gajian tidak valid.");
  const date = parseDay(start);
  const candidate = (offset: number) => {
    const month = date.getUTCMonth() + offset;
    const last = new Date(
      Date.UTC(date.getUTCFullYear(), month + 1, 0),
    ).getUTCDate();
    return new Date(
      Date.UTC(date.getUTCFullYear(), month, Math.min(payday, last)),
    );
  };
  const sameMonth = candidate(0);
  return (sameMonth > date ? sameMonth : candidate(1))
    .toISOString()
    .slice(0, 10);
}
export function cycleDayCount(start: string, end: string): number {
  return (parseDay(end).getTime() - parseDay(start).getTime()) / DAY_MS;
}
