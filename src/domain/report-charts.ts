// Data grafik Riwayat: batang per periode dan laju harian satu periode.
import { DAY_MS, parseDay } from "../lib/calendar";

// Skala sumbu-y yang "bulat" (mis. 0, 1 jt, 2 jt, 3 jt) dengan `count` garis.
export function niceScale(maximum: number, count = 4) {
  if (!Number.isFinite(maximum) || maximum <= 0)
    return { max: count, ticks: Array.from({ length: count + 1 }, (_, index) => index) };
  const raw = maximum / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step =
    [1, 2, 2.5, 5, 10].map((factor) => factor * magnitude).find((value) => value >= raw) ??
    10 * magnitude;
  return {
    max: step * count,
    ticks: Array.from({ length: count + 1 }, (_, index) => index * step),
  };
}

export interface ChartPeriodInput {
  id: string;
  startsOn: string;
  income: number;
  routineExpenses: number;
  extraExpenses: number;
}

export function periodBars(periods: readonly ChartPeriodInput[]) {
  const bars = periods.map((period) => ({
    id: period.id,
    startsOn: period.startsOn,
    routine: period.routineExpenses,
    extra: period.extraExpenses,
    total: period.routineExpenses + period.extraExpenses,
    budget: period.income,
    over: period.routineExpenses + period.extraExpenses > period.income,
  }));
  const scale = niceScale(Math.max(0, ...bars.flatMap((bar) => [bar.total, bar.budget])));
  return { bars, scale };
}

export interface PaceInput {
  startsOn: string;
  // Eksklusif, sama seperti Cycle.endsOn.
  endsOn: string;
  today: string;
  depositAmount: number;
  targets: readonly { targetOn: string; actualAmount: number | null; paidAt: Date | null }[];
  extras: readonly { spentOn: string; amount: number }[];
}

export interface PaceDay {
  day: string;
  // null untuk hari yang belum tiba.
  spent: number | null;
  ideal: number;
}

// Pengeluaran kumulatif per hari dibanding laju ideal (jatah dibagi rata).
// Pengeluaran rutin dihitung pada tanggal targetnya, tambahan pada tanggal
// pengeluarannya.
export function dailyPace(input: PaceInput) {
  const start = parseDay(input.startsOn).getTime();
  const length = Math.round((parseDay(input.endsOn).getTime() - start) / DAY_MS);
  if (length <= 0) throw new Error("Periode jatah tidak valid.");
  const perDay = new Map<string, number>();
  const add = (day: string, amount: number) => perDay.set(day, (perDay.get(day) ?? 0) + amount);
  for (const target of input.targets)
    if (target.paidAt !== null) add(target.targetOn, target.actualAmount ?? 0);
  for (const expense of input.extras) add(expense.spentOn, expense.amount);
  let running = 0;
  const days: PaceDay[] = Array.from({ length }, (_, index) => {
    const day = new Date(start + index * DAY_MS).toISOString().slice(0, 10);
    running += perDay.get(day) ?? 0;
    return {
      day,
      spent: day <= input.today ? running : null,
      ideal: Math.round((input.depositAmount * (index + 1)) / length),
    };
  });
  const latest = [...days].reverse().find((item) => item.spent !== null) ?? null;
  const scale = niceScale(Math.max(input.depositAmount, running));
  return {
    days,
    scale,
    latest,
    ahead: latest !== null && latest.spent !== null && latest.spent > latest.ideal,
  };
}
