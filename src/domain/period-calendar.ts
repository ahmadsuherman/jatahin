// Kalender satu periode jatah: hari dikelompokkan per bulan, minggu mulai Senin.
import { DAY_MS, parseDay } from "../lib/calendar";

export interface CalendarTarget {
  id: string;
  name: string;
  targetOn: string;
  plannedAmount: number;
  actualAmount: number | null;
  paidAt: Date | null;
}

export interface CalendarExtra {
  id: string;
  name: string;
  spentOn: string;
  amount: number;
}

export interface CalendarSaving {
  id: string;
  goalId: string;
  goalName: string;
  savedOn: string;
  // Positif = setor, negatif = tarik.
  amount: number;
}

export interface CalendarItem {
  id: string;
  kind: "rutin" | "tambahan" | "tabungan";
  href?: string;
  name: string;
  amount: number;
  planned: number | null;
  paid: boolean;
}

export interface CalendarDay {
  day: string;
  future: boolean;
  routine: number;
  extra: number;
  total: number;
  // Setoran tabungan bersih hari itu; tidak termasuk pengeluaran.
  saved: number;
  targetCount: number;
  allPaid: boolean;
  overPlan: boolean;
  // 0 = kosong, 1–4 = makin besar dibanding hari terbesar di periode ini.
  intensity: 0 | 1 | 2 | 3 | 4;
  items: CalendarItem[];
}

export interface CalendarMonth {
  month: string;
  // Jumlah sel kosong sebelum hari pertama (Senin = 0).
  leading: number;
  days: CalendarDay[];
}

function groupBy<T>(items: readonly T[], key: (item: T) => string) {
  const groups = new Map<string, T[]>();
  for (const item of items) groups.set(key(item), [...(groups.get(key(item)) ?? []), item]);
  return groups;
}

export function buildPeriodCalendar(input: {
  startsOn: string;
  // Eksklusif, sama seperti Cycle.endsOn.
  endsOn: string;
  today: string;
  targets: readonly CalendarTarget[];
  extras: readonly CalendarExtra[];
  savings?: readonly CalendarSaving[];
}) {
  const start = parseDay(input.startsOn).getTime();
  const length = Math.round((parseDay(input.endsOn).getTime() - start) / DAY_MS);
  if (length <= 0) throw new Error("Periode jatah tidak valid.");
  const targetsByDay = groupBy(input.targets, (target) => target.targetOn);
  const extrasByDay = groupBy(input.extras, (expense) => expense.spentOn);
  const savingsByDay = groupBy(input.savings ?? [], (saving) => saving.savedOn);
  const days = Array.from({ length }, (_, index): Omit<CalendarDay, "intensity"> => {
    const day = new Date(start + index * DAY_MS).toISOString().slice(0, 10);
    const targets = targetsByDay.get(day) ?? [];
    const extras = extrasByDay.get(day) ?? [];
    const savings = savingsByDay.get(day) ?? [];
    const paid = targets.filter((target) => target.paidAt !== null);
    const routine = paid.reduce((total, target) => total + (target.actualAmount ?? 0), 0);
    const extra = extras.reduce((total, expense) => total + expense.amount, 0);
    return {
      day,
      future: day > input.today,
      routine,
      extra,
      total: routine + extra,
      saved: savings.reduce((total, saving) => total + saving.amount, 0),
      targetCount: targets.length,
      allPaid: targets.length > 0 && paid.length === targets.length,
      overPlan: routine > paid.reduce((total, target) => total + target.plannedAmount, 0),
      items: [
        ...targets.map((target) => ({
          id: target.id,
          kind: "rutin" as const,
          name: target.name,
          amount: target.actualAmount ?? target.plannedAmount,
          planned: target.plannedAmount,
          paid: target.paidAt !== null,
        })),
        ...extras.map((expense) => ({
          id: expense.id,
          kind: "tambahan" as const,
          name: expense.name,
          amount: expense.amount,
          planned: null,
          paid: true,
        })),
        ...savings.map((saving) => ({
          id: saving.id,
          kind: "tabungan" as const,
          href: `/tabungan/${saving.goalId}`,
          name: `${saving.amount < 0 ? "Tarik dari" : "Nabung"} ${saving.goalName}`,
          amount: saving.amount,
          planned: null,
          paid: true,
        })),
      ],
    };
  });
  const largest = Math.max(0, ...days.map((day) => day.total));
  const months: CalendarMonth[] = [];
  for (const item of days) {
    const intensity = (item.total && largest ? Math.ceil((item.total / largest) * 4) : 0) as CalendarDay["intensity"];
    const month = item.day.slice(0, 7);
    if (months[months.length - 1]?.month !== month)
      months.push({ month, leading: (parseDay(item.day).getUTCDay() + 6) % 7, days: [] });
    months[months.length - 1].days.push({ ...item, intensity });
  }
  return {
    months,
    spent: days.reduce((total, day) => total + day.total, 0),
  };
}
