import { DAY_MS, parseDay } from "../lib/calendar";
import { cycleDayCount } from "./cycle-dates";
export interface TargetTemplate {
  id: string;
  name: string;
  plannedAmount: number;
  activeDaysMask: number;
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
      template.plannedAmount > 2_147_483_647 ||
      !Number.isInteger(template.activeDaysMask) ||
      template.activeDaysMask < 1 ||
      template.activeDaysMask > 127
    ) {
      throw new Error("Pengeluaran rutin tidak valid.");
    }
  }
  const targets: GeneratedTarget[] = [];
  const first = parseDay(start).getTime();
  for (let index = 0; index < count; index++) {
    const targetOn = new Date(first + index * DAY_MS);
    const bit = 1 << ((targetOn.getUTCDay() + 6) % 7);
    for (const template of templates) {
      if (template.activeDaysMask & bit)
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
