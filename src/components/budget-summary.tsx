import { BudgetAmount } from "@/features/budget/budget-amount";
import { AmountVisibilityToggle } from "@/features/budget/amount-visibility";
import type { calculateBudget } from "@/domain/calculate-budget";

export function BudgetSummary({
  budget,
  deposit,
}: {
  budget: ReturnType<typeof calculateBudget>;
  deposit: number;
}) {
  const used = deposit > 0 ? Math.min(100, (budget.spent / deposit) * 100) : budget.spent > 0 ? 100 : 0;
  const over = budget.spent > deposit;
  return (
    <section aria-labelledby="saldo-periode" className="hero-card">
      <div className="flex items-center justify-between gap-3">
        <h2 id="saldo-periode" className="text-sm font-medium text-hero-muted">
          {budget.safePerDay === null ? "Saldo akhir periode" : "Saldo yang tersisa"}
        </h2>
        <AmountVisibilityToggle className="hero-key" />
      </div>
      <p className={`mt-1 break-words text-[min(2rem,10vw)] font-semibold min-[360px]:text-[min(2.5rem,10.7vw)] leading-tight tracking-[-.055em] tabular-nums ${budget.balance < 0 ? "text-hero-warn" : ""}`}>
        <BudgetAmount amount={budget.balance} />
      </p>
      <span aria-hidden="true" className="mt-4 block h-2.5 rounded-[4px] bg-hero-ink/15">
        <span className={`block h-full rounded-[4px] ${over ? "bg-hero-warn" : "bg-hero-warm"}`} style={{ width: `${used}%` }} />
      </span>
      <p className="mt-2 text-xs leading-5 text-hero-muted tabular-nums">
        Terpakai <BudgetAmount amount={budget.spent} /> dari <BudgetAmount amount={deposit} />
      </p>
      {budget.safePerDay !== null && (
        <div className="mt-4 border-t border-hero-ink/15 pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-hero-muted">Jatah aman per hari</p>
            <p className={`text-xl font-semibold tracking-tight tabular-nums ${budget.safePerDay < 0 ? "text-hero-warn" : ""}`}>
              <BudgetAmount amount={budget.safePerDay} />
            </p>
          </div>
          <p className="mt-1 text-xs leading-5 text-hero-muted">
            {budget.remainingDays} hari tersisa. Anggaran rutin yang belum dicatat{budget.reserved > 0 ? " dan jatah nabung" : ""} sudah disisihkan.
          </p>
        </div>
      )}
    </section>
  );
}
