import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { savingsOverview } from "@/server/queries/savings";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { AmountVisibility, AmountVisibilityToggle } from "@/features/budget/amount-visibility";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { GoalCard } from "@/features/savings/goal-card";
import { MAX_ACTIVE_GOALS } from "@/domain/savings";

export default async function Savings() {
  const user = await requireUser();
  const overview = await savingsOverview(user.id);
  const canAdd = overview.active.length < MAX_ACTIVE_GOALS;
  return (
    <AmountVisibility>
      <div className="space-y-7">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Sedikit demi sedikit</p>
            <h1 className="page-title mt-3">Tabungan.</h1>
          </div>
          {canAdd && overview.goals.length > 0 && (
            <Link href="/tabungan/baru" className="secondary">
              <Icon name="plus" className="h-4 w-4" />
              Target baru
            </Link>
          )}
        </header>
        {overview.goals.length === 0 ? (
          <EmptyState
            title="Mulai nabung untuk sesuatu."
            description="Tentukan apa yang ingin kamu beli dan kapan. Jatahin menghitung berapa yang perlu disisihkan setiap hari."
            href="/tabungan/baru"
            action="Buat target tabungan"
            icon="wallet"
          />
        ) : (
          <>
            <section className="glass p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow">Total terkumpul</p>
                  <p className="mt-2 text-2xl font-semibold tabular-nums"><BudgetAmount amount={overview.totalSaved} /></p>
                </div>
                <AmountVisibilityToggle />
              </div>
              {overview.perDayTotal > 0 && (
                <p className="mt-3 text-sm text-muted">
                  Jatah nabung hari ini <span className="font-semibold text-ink"><BudgetAmount amount={overview.perDayTotal} /></span> untuk {overview.active.length} target.
                </p>
              )}
            </section>
            {overview.active.length > 0 && (
              <section aria-labelledby="active-goals" className="space-y-3">
                <h2 id="active-goals" className="section-title">Sedang dikumpulkan</h2>
                {overview.active.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
                {!canAdd && (
                  <p className="text-xs leading-5 text-muted">
                    Maksimal {MAX_ACTIVE_GOALS} target aktif. Selesaikan atau arsipkan salah satu untuk menambah target baru.
                  </p>
                )}
              </section>
            )}
            {overview.achieved.length > 0 && (
              <section aria-labelledby="achieved-goals" className="space-y-3">
                <h2 id="achieved-goals" className="section-title">Sudah tercapai</h2>
                {overview.achieved.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
              </section>
            )}
            {overview.archived.length > 0 && (
              <details className="rounded-2xl border border-line/10 px-4">
                <summary className="cursor-pointer py-3 text-sm font-medium">Diarsipkan ({overview.archived.length})</summary>
                <div className="space-y-3 pb-4">
                  {overview.archived.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
                </div>
              </details>
            )}
          </>
        )}
      </div>
    </AmountVisibility>
  );
}
