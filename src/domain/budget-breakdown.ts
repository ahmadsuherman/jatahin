interface BreakdownInput {
  paid: number;
  extra: number;
  saved: number;
  remainingTarget: number;
  reserved: number;
  balance: number;
}
export type BudgetPartId = "paid" | "extra" | "saved" | "routine" | "savings" | "free";

/**
 * Membagi jatah satu periode menjadi bagian yang sudah keluar, disisihkan, dan bebas.
 * `share` adalah lebar bagian pada bilah (0–1). Bagian negatif tidak digambar,
 * dan jika pengeluaran melebihi jatah, bilah mengikuti total pengeluarannya.
 */
export function budgetBreakdown(budget: BreakdownInput) {
  const amounts: [BudgetPartId, number][] = [
    ["paid", budget.paid],
    ["extra", budget.extra],
    ["saved", budget.saved],
    ["routine", budget.remainingTarget],
    ["savings", budget.reserved],
    ["free", budget.balance - budget.remainingTarget - budget.reserved],
  ];
  const total = amounts.reduce((sum, [, amount]) => sum + Math.max(0, amount), 0);
  return amounts.map(([id, amount]) => ({ id, amount, share: total ? Math.max(0, amount) / total : 0 }));
}
