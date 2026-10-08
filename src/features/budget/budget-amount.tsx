"use client";

import { rupiah } from "@/lib/money";
import { useAmountVisibility } from "./amount-visibility";

export function BudgetAmount({ amount }: { amount: number }) {
  const { hidden } = useAmountVisibility();
  return <span data-budget-amount aria-label={hidden ? "Nominal disembunyikan" : undefined}>
    {hidden ? "••••••" : rupiah(amount)}
  </span>;
}
