import { DAY_MS, parseDay } from "../lib/calendar";
interface BudgetTarget {
  plannedAmount: number;
  actualAmount: number | null;
  paidAt: Date | null;
}
interface BudgetInput {
  depositAmount: number;
  startsOn: string;
  endsOn: string;
  today: string;
  targets: readonly BudgetTarget[];
  extras: readonly { amount: number }[];
  // Tabungan: setoran bersih dalam periode ini dan jatah nabung yang
  // disisihkan untuk sisa hari periode. Tidak dihitung sebagai pengeluaran.
  savings?: { saved: number; reserved: number };
}
function sum(values: readonly number[]): number {
  const total = values.reduce((amount, value) => {
    if (!Number.isSafeInteger(value) || value < 0)
      throw new Error("Nominal tidak valid.");
    return amount + value;
  }, 0);
  if (!Number.isSafeInteger(total))
    throw new Error("Total nominal melampaui batas.");
  return total;
}
export function calculateBudget(input: BudgetInput) {
  sum([input.depositAmount]);
  const start = parseDay(input.startsOn).getTime();
  const end = parseDay(input.endsOn).getTime();
  const today = parseDay(input.today).getTime();
  if (end <= start) throw new Error("Periode jatah tidak valid.");
  for (const target of input.targets) {
    if ((target.paidAt === null) !== (target.actualAmount === null))
      throw new Error("Status pembayaran tidak konsisten.");
  }
  const planned = sum(input.targets.map((target) => target.plannedAmount));
  const paid = sum(
    input.targets
      .filter((target) => target.paidAt !== null)
      .map((target) => target.actualAmount ?? 0),
  );
  const extra = sum(input.extras.map((expense) => expense.amount));
  const spent = sum([paid, extra]);
  const remainingTarget = sum(
    input.targets
      .filter((target) => target.paidAt === null)
      .map((target) => target.plannedAmount),
  );
  sum([spent, remainingTarget]);
  const saved = input.savings?.saved ?? 0;
  const reserved = Math.max(0, input.savings?.reserved ?? 0);
  const balance = input.depositAmount - spent - saved;
  const remainingDays = Math.max(0, (end - Math.max(start, today)) / DAY_MS);
  return {
    planned,
    paid,
    extra,
    spent,
    balance,
    remainingTarget,
    remainingDays,
    saved,
    reserved,
    safePerDay:
      remainingDays === 0
        ? null
        : Math.floor((balance - remainingTarget - reserved) / remainingDays),
    completed: input.targets.filter((target) => target.paidAt !== null).length,
    targetCount: input.targets.length,
  };
}
