import { parseDay } from "../lib/calendar";
import { cycleDayCount } from "./cycle-dates";
import { generateDailyTargets, type TargetTemplate } from "./generate-daily-targets";

export function generateCycleTargets(
  startsOn: string,
  endsOn: string,
  today: string,
  templates: readonly TargetTemplate[],
) {
  parseDay(today);
  const days = cycleDayCount(startsOn, endsOn);
  if (days < 1 || days > 62) throw new Error("Periode jatah harus berlangsung 1–62 hari.");
  if (startsOn > today) throw new Error("Periode jatah baru bisa dimulai hari ini atau sebelumnya.");
  return generateDailyTargets(startsOn, endsOn, templates);
}
