import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { savingsChecklist, savingsOverview } from "@/server/queries/savings";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { AmountVisibility, AmountVisibilityToggle } from "@/features/budget/amount-visibility";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { SavingsChecklist } from "@/features/savings/savings-checklist";
import { GoalCard } from "@/features/savings/goal-card";
import { MAX_ACTIVE_GOALS } from "@/domain/savings";

export default async function Savings() {
  const user = await requireUser();
  const overview = await savingsOverview(user.id);
  const canAdd = overview.active.length < MAX_ACTIVE_GOALS;
  const items = savingsChecklist(overview);
  return (
    <AmountVisibility>
      <div className="space-y-8">
        <header>
          <p className="text-sm text-muted">Sedikit demi sedikit</p>
          <h1 className="page-title mt-1">Tabungan.</h1>
        </header>
        {overview.goals.length === 0 ? (
          <EmptyState
            title="Mulai nabung untuk sesuatu."
            description="Tentukan apa yang ingin kamu beli dan kapan. Jatahin menghitung berapa yang perlu disisihkan setiap hari."
            href="/tabungan/baru"
            action="Buat target tabungan"
            icon="piggy"
          />
        ) : (
          <>
            <section aria-labelledby="total-saved" className="hero-card">
              <div className="flex items-center justify-between gap-3">
                <h2 id="total-saved" className="text-sm font-medium text-hero-muted">Total terkumpul</h2>
                <AmountVisibilityToggle className="hero-key" />
              </div>
              <p className="mt-1 break-words text-[min(2rem,10vw)] font-semibold leading-tight tracking-[-.055em] tabular-nums min-[360px]:text-[min(2.5rem,10.7vw)]">
                <BudgetAmount amount={overview.totalSaved} />
              </p>
              {overview.goals.some((goal) => goal.people.length > 1) && (
                <p className="mt-1 text-xs leading-5 text-hero-muted">Di tabungan bersama, hanya setoranmu yang dihitung di sini.</p>
              )}
              {overview.perDayTotal > 0 && (
                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 border-t border-hero-ink/15 pt-4">
                  <p className="text-sm text-hero-muted">Jatah nabung hari ini</p>
                  <p className="text-xl font-semibold tracking-tight tabular-nums"><BudgetAmount amount={overview.perDayTotal} /></p>
                </div>
              )}
            </section>
            {items.length > 0 && <SavingsChecklist items={items} today={overview.today} linked={false} />}
            {canAdd && overview.active.length === 0 && (
              <Link href="/tabungan/baru" className="primary w-full">
                <Icon name="plus" className="h-4 w-4" />
                Target baru
              </Link>
            )}
            {overview.active.length > 0 && (
              <section aria-labelledby="active-goals" className="space-y-3.5">
                <div className="flex items-center justify-between gap-3">
                  <h2 id="active-goals" className="section-title">Sedang dikumpulkan</h2>
                  {canAdd && (
                    <Link href="/tabungan/baru" className="secondary !min-h-9 shrink-0 !gap-1 !rounded-xl !px-3 !py-1 text-xs">
                      <Icon name="plus" className="h-4 w-4" />
                      Target baru
                    </Link>
                  )}
                </div>
                {overview.active.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
                {!canAdd && (
                  <p className="text-xs leading-5 text-muted">
                    Maksimal {MAX_ACTIVE_GOALS} target aktif. Selesaikan atau arsipkan salah satu untuk menambah target baru.
                  </p>
                )}
              </section>
            )}
            {overview.achieved.length > 0 && (
              <section aria-labelledby="achieved-goals" className="space-y-3.5">
                <h2 id="achieved-goals" className="section-title">Sudah tercapai</h2>
                {overview.achieved.map((goal) => <GoalCard key={goal.id} goal={goal} />)}
              </section>
            )}
            {overview.archived.length > 0 && (
              <details className="group">
                <summary className="secondary w-full cursor-pointer list-none">
                  <span className="flex-1 text-left">Diarsipkan ({overview.archived.length})</span>
                  <Icon name="down" className="h-4 w-4 text-muted transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="space-y-3.5 pt-4">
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
