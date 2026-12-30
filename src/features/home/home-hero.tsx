"use client";
import { AmountVisibilityToggle } from "@/features/budget/amount-visibility";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { useRollingNumber } from "./use-rolling-number";

function RollingAmount({ amount }: { amount: number }) {
  return <BudgetAmount amount={useRollingNumber(amount)} />;
}

export function HomeHero({
  safePerDay,
  balance,
  spent,
  remainingDays,
  totalDays,
  reservedSavings,
}: {
  safePerDay: number | null;
  balance: number;
  spent: number;
  remainingDays: number;
  totalDays: number;
  reservedSavings: boolean;
}) {
  const passed = totalDays - remainingDays;
  const short = safePerDay !== null && safePerDay < 0;
  return (
    <section aria-labelledby="jatah-aman" className="hero-card">
      <div className="flex items-center justify-between gap-3">
        <h2 id="jatah-aman" className="text-sm font-medium text-hero-muted">Jatah aman per hari</h2>
        <AmountVisibilityToggle className="hero-key" />
      </div>
      <p className={`mt-1 break-words font-semibold leading-none tracking-[-.055em] tabular-nums ${safePerDay === null ? "text-2xl" : "text-[min(2.75rem,11.5vw)]"} ${short ? "text-hero-warn" : ""}`}>
        {safePerDay === null ? "Periode jatah sudah berakhir" : <RollingAmount amount={safePerDay} />}
      </p>
      <p className="mt-3 text-xs leading-5 text-hero-muted">
        {short
          ? "Saldo belum cukup untuk semua rencana. Periksa anggaran rutin atau target tabunganmu."
          : `Anggaran rutin yang belum dicatat${reservedSavings ? " dan jatah nabung" : ""} sudah disisihkan.`}
      </p>
      <div className="mt-5" role="img" aria-label={`${remainingDays} dari ${totalDays} hari tersisa, termasuk hari ini`}>
        <div className="flex h-5 items-end gap-[2px]" aria-hidden="true">
          {Array.from({ length: totalDays }, (_, index) => (
            <span
              key={index}
              className={`min-w-0 flex-1 rounded-full ${index < passed ? "h-2 bg-hero-ink/25" : index === passed ? "h-5 bg-hero-warm" : "h-3 bg-hero-ink/80"}`}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-hero-muted" aria-hidden="true">{remainingDays} hari tersisa, termasuk hari ini</p>
      </div>
      <dl className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(6.75rem,1fr))] gap-4 border-t border-hero-ink/15 pt-4">
        <div className="min-w-0">
          <dt className="text-xs text-hero-muted">Saldo tersisa</dt>
          <dd className={`mt-1 break-words text-base font-semibold tracking-tight tabular-nums min-[360px]:text-lg ${balance < 0 ? "text-hero-warn" : ""}`}><RollingAmount amount={balance} /></dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-hero-muted">Terpakai</dt>
          <dd className="mt-1 break-words text-base font-semibold tracking-tight tabular-nums min-[360px]:text-lg"><RollingAmount amount={spent} /></dd>
        </div>
      </dl>
    </section>
  );
}
