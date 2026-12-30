import { DAY_MS, parseDay } from "../lib/calendar";
import { MAX_RUPIAH } from "../lib/money-input";
import { cycleDayCount } from "./cycle-dates";
import { occursOn, validSchedule } from "./routine-schedule";
export interface TargetTemplate {
  id: string;
  name: string;
  plannedAmount: number;
  activeDaysMask: number;
  /** Tanggal tiap bulan; 0 atau kosong berarti jadwal mingguan. */
  monthDaysMask?: number;
  sortOrder: number;
}
export interface GeneratedTarget {
  templateId: string;
  targetOn: Date;
  name: string;
  plannedAmount: number;
  sortOrder: number;
}
export function generateDailyTargets(
  start: string,
  end: string,
  templates: readonly TargetTemplate[],
): GeneratedTarget[] {
  const count = cycleDayCount(start, end);
  if (count < 1 || count > 62)
    throw new Error("Periode jatah harus berlangsung 1–62 hari.");
  if (
    new Set(templates.map((template) => template.id)).size !== templates.length
  ) {
    throw new Error("Pengeluaran rutin duplikat.");
  }
  for (const template of templates) {
    if (
      !Number.isInteger(template.plannedAmount) ||
      template.plannedAmount < 0 ||
      template.plannedAmount > MAX_RUPIAH ||
      !validSchedule(template)
    ) {
      throw new Error("Pengeluaran rutin tidak valid.");
    }
  }
  const targets: GeneratedTarget[] = [];
  const first = parseDay(start).getTime();
  for (let index = 0; index < count; index++) {
    const targetOn = new Date(first + index * DAY_MS);
    for (const template of templates) {
      if (occursOn(template, targetOn))
        targets.push({
          templateId: template.id,
          targetOn,
          name: template.name,
          plannedAmount: template.plannedAmount,
          sortOrder: template.sortOrder,
        });
    }
  }
  return targets;
}
