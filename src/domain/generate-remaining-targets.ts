import { parseDay } from "../lib/calendar";
import { cycleDayCount } from "./cycle-dates";
import {
  generateDailyTargets,
  type TargetTemplate,
} from "./generate-daily-targets";

export function generateRemainingTargets(
  startsOn: string,
  endsOn: string,
  today: string,
  templates: readonly TargetTemplate[],
) {
  parseDay(today);
  const days = cycleDayCount(startsOn, endsOn);
  if (days < 1 || days > 62) throw new Error("Periode jatah harus berlangsung 1–62 hari.");
  if (today < startsOn || today >= endsOn)
    throw new Error(
      "Pengeluaran rutin hanya bisa diterapkan ke periode jatah yang sedang berjalan.",
    );
  return generateDailyTargets(startsOn, endsOn, templates);
}
