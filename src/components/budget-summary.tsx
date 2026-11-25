import { BudgetAmount } from "@/features/budget/budget-amount";
import { AmountVisibilityToggle } from "@/features/budget/amount-visibility";
import type { calculateBudget } from "@/domain/calculate-budget";
import { Icon } from "./ui/icon";
export function BudgetSummary({
  budget,
}: {
  budget: ReturnType<typeof calculateBudget>;
}) {
  return (
    <section className="glass relative overflow-hidden p-6">
      <div
        className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-accent/10"
        aria-hidden="true"
      />
      <div
        className="absolute -right-4 -top-4 h-32 w-32 rounded-full border border-accent/10"
        aria-hidden="true"
      />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow">Saldo yang tersisa</p>
          <AmountVisibilityToggle />
        </div>
        <p
          className={`mt-4 break-words text-[2rem] font-semibold leading-tight tracking-[-.055em] tabular-nums ${budget.balance < 0 ? "text-danger" : ""}`}
        >
          <BudgetAmount amount={budget.balance} />
        </p>
        <div className="mt-3 flex items-center gap-2 text-sm text-muted">
          <Icon name="wallet" className="h-4 w-4" />
          Terpakai <BudgetAmount amount={budget.spent} />
        </div>
        <div className="mt-7 border-t border-line/10 pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-muted">Jatah aman per hari</p>
            <p
              className={`text-xl font-semibold tracking-tight tabular-nums ${budget.safePerDay !== null && budget.safePerDay < 0 ? "text-danger" : "text-accent"}`}
            >
              {budget.safePerDay === null
                ? "Periode jatah sudah berakhir"
                : <BudgetAmount amount={budget.safePerDay} />}
            </p>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">
            {budget.remainingDays > 0
              ? `${budget.remainingDays} hari tersisa, termasuk hari ini. Anggaran rutin yang belum dicatat${budget.reserved > 0 ? " dan jatah nabung" : ""} sudah disisihkan.`
              : "Lihat rincian pembayaran dalam riwayat periode jatah."}
          </p>
        </div>
      </div>
    </section>
  );
}
