interface KikiTarget {
  plannedAmount: number;
  actualAmount: number | null;
  paidAt: Date | null;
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

export function calculateKikiState(
  targets: readonly KikiTarget[],
  extras: readonly { amount: number }[],
) {
  for (const target of targets) {
    if ((target.paidAt === null) !== (target.actualAmount === null))
      throw new Error("Status pembayaran tidak konsisten.");
  }
  const planned = sum(targets.map((target) => target.plannedAmount));
  const spent = sum([
    ...targets.map((target) => target.actualAmount ?? 0),
    ...extras.map((expense) => expense.amount),
  ]);
  return { planned, spent, overTarget: spent > planned };
}
