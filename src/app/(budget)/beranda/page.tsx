import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { activeCycle, cycleBudget } from "@/server/queries/cycles";
import { dayKey, displayDay, todayKey } from "@/lib/calendar";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { AmountVisibility } from "@/features/budget/amount-visibility";
import { NewCycleButton } from "@/features/cycles/new-cycle-button";
import { BudgetSummary } from "@/components/budget-summary";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { DailyChecklist } from "@/features/targets/daily-checklist";
import { KikiMascot } from "@/components/mascot/kiki-mascot";
import { CycleSetupGuide } from "@/features/cycles/cycle-setup-guide";
import { userTemplates } from "@/server/queries/profile";
import { cycleSavings, savingsChecklist, savingsOverview } from "@/server/queries/savings";
import { SavingsChecklist } from "@/features/savings/savings-checklist";
export default async function Home() {
  const user = await requireUser();
  const cycle = await activeCycle(user.id);
  const today = todayKey();
  const name = user.name?.trim().split(/\s+/)[0];
  if (!cycle)
    return (
      <div className="space-y-7">
        <div className="min-w-0 max-w-full">
          <p className="eyebrow">Rencana pertama dimulai di sini</p>
          <h1 className="page-title mt-3">Halo{name ? `, ${name}` : ""}.</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Buat ruang untuk kebutuhanmu, satu hari setiap kali.
          </p>
        </div>
        <KikiMascot welcome />
        <EmptyState
          title="Mulai dari jatahmu."
          description="Tentukan jatah dan rentang waktu yang kamu inginkan, lalu tambahkan pengeluaran rutin seperti makan dan transportasi."
          href="/cycle/baru"
          action="Mulai periode jatah"
          icon="wallet"
          actionTour="mulai-periode"
        />
        <Link
          href="/profil/template"
          data-tour="rutin"
          className="flex items-center justify-between border-y border-line/10 py-5 text-sm font-medium"
        >
          Siapkan pengeluaran rutin
          <Icon name="arrow" className="h-5 w-5" />
        </Link>
      </div>
    );
  const savings = await savingsOverview(user.id);
  const budget = cycleBudget(cycle, cycleSavings(savings, cycle));
  const savingItems = savingsChecklist(savings);
  const targets = cycle.dailyTargets.filter(
    (target) => dayKey(target.targetOn) === today,
  );
  const paid = targets.filter((target) => target.paidAt !== null).length;
  const templates = cycle.dailyTargets.length ? [] : await userTemplates(user.id);
  return (
    <AmountVisibility>
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 max-w-full">
          <p className="eyebrow">{displayDay(today, true)}</p>
          <h1 className="page-title mt-3">Halo{name ? `, ${name}` : ""}.</h1>
          <p className="mt-2 text-sm text-muted">
            Ada rencana untuk hari yang lebih tenang.
          </p>
        </div>
        <Link href={`/riwayat/${cycle.id}`} className="secondary text-xs">
          Periode jatah berjalan
          <Icon name="chevron" className="h-4 w-4" />
        </Link>
      </div>
      {!cycle.dailyTargets.length && <CycleSetupGuide cycle={cycle} templates={templates} />}
      <div className="grid gap-6">
        <div data-tour="saldo">
          <BudgetSummary budget={budget} />
        </div>
        <section className="flex flex-col justify-center px-1 py-2">
          <p className="eyebrow">Batas periode jatah</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight">
            {displayDay(cycle.endsOn)}
          </h2>
          <dl className="mt-6 space-y-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Jatah untuk periode ini</dt>
              <dd className="font-medium tabular-nums">
                <BudgetAmount amount={cycle.depositAmount} />
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Sisa anggaran rutin</dt>
              <dd className="font-medium tabular-nums">
                <BudgetAmount amount={budget.remainingTarget} />
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Pengeluaran rutin</dt>
              <dd className="font-medium tabular-nums">
                <BudgetAmount amount={budget.paid} />
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Pengeluaran tambahan</dt>
              <dd className="font-medium tabular-nums">
                <BudgetAmount amount={budget.extra} />
              </dd>
            </div>
            {(budget.saved !== 0 || budget.reserved > 0) && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Ditabung periode ini</dt>
                <dd className="font-medium tabular-nums">
                  <BudgetAmount amount={budget.saved} />
                </dd>
              </div>
            )}
          </dl>
          <p className="mt-3 text-xs leading-5 text-muted">Sisa anggaran rutin adalah dana yang disisihkan untuk pengeluaran rutin yang belum dicatat.</p>
        </section>
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="section-title">Pengeluaran hari ini</h2>
          <Link
            href="/hari-ini"
            className="flex items-center gap-1 text-xs font-medium text-accent"
          >
            {paid}/{targets.length} dibayar
            <Icon name="chevron" className="h-4 w-4" />
          </Link>
        </div>
        <Link href="/profil/template" data-tour="rutin" className="secondary mb-4 w-full">
          <Icon name="plus" className="h-4 w-4" />
          {cycle.dailyTargets.length ? "Kelola pengeluaran rutin" : "Tambah pengeluaran rutin"}
        </Link>
        <div className="rounded-2xl border border-line/10 bg-surface/30 px-4 mb-3">
          <DailyChecklist
            targets={targets}
            today={today}
            extras={cycle.extraExpenses.filter(
              (expense) => dayKey(expense.spentOn) === today,
            )}
          />
        </div>
        {!targets.length && (
          <p className="rounded-2xl border border-dashed border-line/20 p-6 text-sm leading-6 text-muted">
            {cycle.dailyTargets.length
              ? "Tidak ada pengeluaran rutin yang dijadwalkan hari ini. Pengeluaran lainnya tetap bisa dicatat lewat Tambah."
              : "Checklist akan muncul setelah pengeluaran rutin diterapkan ke periode jatah ini. Pengeluaran tambahan tetap bisa dicatat lewat Tambah."}
          </p>
        )}
      </section>
      {savingItems.length > 0 ? (
        <div data-tour="nabung">
          <SavingsChecklist items={savingItems} today={today} />
        </div>
      ) : savings.goals.length === 0 ? (
        <Link
          href="/tabungan/baru"
          data-tour="nabung"
          className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-line/20 p-4 text-sm"
        >
          <span>
            <span className="block font-medium">Mulai nabung untuk sesuatu</span>
            <span className="mt-1 block text-xs text-muted">Jatahin menghitung jatah nabung harianmu.</span>
          </span>
          <Icon name="arrow" className="h-5 w-5 shrink-0" />
        </Link>
      ) : null}
      <p className="text-xs leading-5 text-muted">
        Periode {displayDay(cycle.startsOn)} sampai sebelum{" "}
        {displayDay(cycle.endsOn)}.
      </p>
      <NewCycleButton endsOn={dayKey(cycle.endsOn)} />
    </div>
    </AmountVisibility>
  );
}
