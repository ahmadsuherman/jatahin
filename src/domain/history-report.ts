import { parseDay } from "../lib/calendar";

export interface ReportPeriodInput {
  id: string;
  startsOn: string;
  endsOn: string;
  income: number;
  routineExpenses: number;
  extraExpenses: number;
}

function total(values: readonly number[]): number {
  const result = values.reduce((sum, value) => {
    if (!Number.isSafeInteger(value) || value < 0)
      throw new Error("Nominal laporan tidak valid.");
    return sum + value;
  }, 0);
  if (!Number.isSafeInteger(result))
    throw new Error("Total laporan melampaui batas.");
  return result;
}

export function createHistoryReport(input: readonly ReportPeriodInput[]) {
  if (new Set(input.map((period) => period.id)).size !== input.length)
    throw new Error("Periode laporan tidak boleh berulang.");
  const periods = input.map((period) => {
    if (parseDay(period.endsOn) <= parseDay(period.startsOn))
      throw new Error("Tanggal periode laporan tidak valid.");
    total([period.income]);
    const expenses = total([period.routineExpenses, period.extraExpenses]);
    return { ...period, expenses, balance: period.income - expenses };
  });
  const income = total(periods.map((period) => period.income));
  const routineExpenses = total(periods.map((period) => period.routineExpenses));
  const extraExpenses = total(periods.map((period) => period.extraExpenses));
  const expenses = total([routineExpenses, extraExpenses]);
  return { periods, income, routineExpenses, extraExpenses, expenses, balance: income - expenses };
}

export type HistoryReportData = ReturnType<typeof createHistoryReport>;
