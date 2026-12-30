import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { activeCycle, cycleBudget } from "@/server/queries/cycles";
import { DAY_MS, dayKey, displayDay, todayKey } from "@/lib/calendar";
import { EventBackdrop, EventGreeting } from "@/features/events/event-backdrop";
import { AmountVisibility } from "@/features/budget/amount-visibility";
import { NewCycleButton } from "@/features/cycles/new-cycle-button";
import { HomeHero } from "@/features/home/home-hero";
import { QuickKeys } from "@/features/home/quick-keys";
import { BudgetBreakdown } from "@/features/home/budget-breakdown";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { DailyChecklist } from "@/features/targets/daily-checklist";
import { KikiMascot } from "@/components/mascot/kiki-mascot";
import { CycleSetupGuide } from "@/features/cycles/cycle-setup-guide";
import { homeMood, kikiActivity } from "@/domain/kiki-mood";
import { calculateKikiState } from "@/domain/kiki-state";
import { todayEvent } from "@/server/queries/events";
import { userTemplates } from "@/server/queries/profile";
import { cycleSavings, savingEntries, savingsChecklist, savingsOverview } from "@/server/queries/savings";
import { SavingsChecklist } from "@/features/savings/savings-checklist";
export default async function Home() {
  const user = await requireUser();
  const cycle = await activeCycle(user.id);
  const today = todayKey();
  const event = await todayEvent();
  const name = user.name?.trim().split(/\s+/)[0];
  if (!cycle)
    return (
      <>
        <EventBackdrop event={event} />
        <div className="space-y-7">
          <div className="min-w-0 max-w-full">
            <p className="eyebrow">Rencana pertama dimulai di sini</p>
            <h1 className="page-title mt-3">Halo{name ? `, ${name}` : ""}.</h1>
            <div className="mt-2"><EventGreeting event={event} /></div>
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
            className="tile flex items-center justify-between p-4 text-sm font-medium"
          >
            Siapkan pengeluaran rutin
            <Icon name="arrow" className="h-5 w-5" />
          </Link>
        </div>
      </>
    );
  const savings = await savingsOverview(user.id);
  const budget = cycleBudget(cycle, cycleSavings(savings, cycle));
  const savingItems = savingsChecklist(savings);
  const targets = cycle.dailyTargets.filter(
    (target) => dayKey(target.targetOn) === today,
  );
  const paid = targets.filter((target) => target.paidAt !== null).length;
  const templates = cycle.dailyTargets.length ? [] : await userTemplates(user.id);
  const extras = cycle.extraExpenses.filter((expense) => dayKey(expense.spentOn) === today);
  const activity = kikiActivity(
    [
      ...cycle.dailyTargets.flatMap((target) => (target.paidAt ? [todayKey(target.paidAt)] : [])),
      ...cycle.extraExpenses.map((expense) => todayKey(expense.createdAt)),
      ...savingEntries(savings).map((entry) => entry.savedOn),
    ],
    today,
    todayKey(cycle.createdAt),
  );
  const kiki = calculateKikiState(targets, extras);
  const mood = homeMood({
    activity, paid, total: targets.length, balance: budget.balance, overTarget: kiki.overTarget, event: event !== null,
    hour: (new Date().getUTCHours() + 7) % 24,
  });
  return (
    <AmountVisibility>
      <EventBackdrop event={event} />
      <div className="space-y-8">
        <header>
          <p className="text-sm text-muted">{displayDay(today, true)}</p>
          <h1 className="page-title mt-1">Halo{name ? `, ${name}` : ""}.</h1>
          <div className="mt-2"><EventGreeting event={event} /></div>
        </header>
        <div className="space-y-6">
          <div data-tour="saldo">
            <HomeHero
              safePerDay={budget.safePerDay}
              balance={budget.balance}
              spent={budget.spent}
              remainingDays={budget.remainingDays}
              totalDays={Math.round((cycle.endsOn.getTime() - cycle.startsOn.getTime()) / DAY_MS)}
              reservedSavings={budget.reserved > 0}
            />
          </div>
          <QuickKeys cycleId={cycle.id} hasTargets={cycle.dailyTargets.length > 0} />
          <KikiMascot date={today} budget={kiki} message={mood} row />
        </div>
        {!cycle.dailyTargets.length && <CycleSetupGuide cycle={cycle} templates={templates} />}
        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="section-title">Pengeluaran hari ini</h2>
            <Link href="/hari-ini" className="secondary !min-h-9 !gap-1 !rounded-xl !px-3 !py-1 text-xs">
              {paid}/{targets.length} dibayar
              <Icon name="chevron" className="h-4 w-4" />
            </Link>
          </div>
          <div className="glass px-4">
            <DailyChecklist targets={targets} today={today} />
            {!targets.length && (
              <p className="border-t border-line/10 py-5 text-sm leading-6 text-muted">
                {cycle.dailyTargets.length
                  ? "Tidak ada pengeluaran rutin yang dijadwalkan hari ini. Pengeluaran lainnya tetap bisa dicatat lewat Tambah."
                  : "Checklist akan muncul setelah pengeluaran rutin diterapkan ke periode jatah ini. Pengeluaran tambahan tetap bisa dicatat lewat Tambah."}
              </p>
            )}
          </div>
        </section>
        {savingItems.length > 0 ? (
          <div data-tour="nabung">
            <SavingsChecklist items={savingItems} today={today} />
          </div>
        ) : savings.goals.length === 0 ? (
          <Link href="/tabungan/baru" data-tour="nabung" className="tile flex items-center gap-4 p-4 text-sm">
            <Icon name="piggy" className="h-7 w-7 shrink-0 text-accent" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">Mulai nabung untuk sesuatu</span>
              <span className="mt-1 block text-xs text-muted">Jatahin menghitung jatah nabung harianmu.</span>
            </span>
            <Icon name="chevron" className="h-5 w-5 shrink-0 text-muted" />
          </Link>
        ) : null}
        <BudgetBreakdown deposit={cycle.depositAmount} budget={budget} />
        <div className="space-y-4 border-t border-line/10 pt-6">
          <p className="text-sm leading-6 text-muted">
            Periode {displayDay(cycle.startsOn)} sampai sebelum {displayDay(cycle.endsOn)}.
          </p>
          <NewCycleButton endsOn={dayKey(cycle.endsOn)} />
        </div>
      </div>
    </AmountVisibility>
  );
}
