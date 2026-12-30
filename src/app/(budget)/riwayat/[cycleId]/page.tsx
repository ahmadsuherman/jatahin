import { notFound } from "next/navigation";
import { requireUser } from "@/server/require-user";
import { cycleDetail } from "@/server/queries/history";
import { dayKey, displayDay, displayRange, todayKey, DAY_MS } from "@/lib/calendar";
import { idSchema } from "@/lib/validation";
import { calculateBudget } from "@/domain/calculate-budget";
import { cycleSavings, savingEntries, savingsOverview } from "@/server/queries/savings";
import Link from "@/components/ui/app-link";
import { rupiah } from "@/lib/money";
import { BudgetSummary } from "@/components/budget-summary";
import { BudgetBreakdown } from "@/features/home/budget-breakdown";
import { Icon } from "@/components/ui/icon";
import { DailyChecklist } from "@/features/targets/daily-checklist";
import { ExpenseList } from "@/features/expenses/expense-list";
import { dailyPace } from "@/domain/report-charts";
import { PaceChart } from "@/features/history/pace-chart";
export default async function Detail({
  params,
  searchParams,
}: {
  params: Promise<{ cycleId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser(),
    { cycleId } = await params,
    { hari } = await searchParams;
  if (!idSchema.safeParse(cycleId).success) notFound();
  const cycle = await cycleDetail(user.id, cycleId);
  if (!cycle) notFound();
  const today = todayKey(),
    start = dayKey(cycle.startsOn),
    end = dayKey(cycle.endsOn);
  const savings = await savingsOverview(user.id);
  const budget = calculateBudget({
    depositAmount: cycle.depositAmount,
    startsOn: start,
    endsOn: end,
    today,
    targets: cycle.dailyTargets,
    extras: cycle.extraExpenses,
    savings: cycleSavings(savings, cycle),
  });
  const periodSavings = savingEntries(savings, { startsOn: start, endsOn: end });
  const groups = new Map<string, typeof cycle.dailyTargets>();
  for (const target of cycle.dailyTargets) {
    const key = dayKey(target.targetOn);
    groups.set(key, [...(groups.get(key) ?? []), target]);
  }
  return (
    <div className="space-y-8">
      <header>
        <Link href="/riwayat" className="secondary !min-h-10 !gap-1.5 !rounded-xl !px-3 !py-1.5 text-xs">
          <Icon name="back" className="h-4 w-4" />
          Riwayat
        </Link>
        <p className="mt-6 text-sm text-muted">Rincian periode jatah</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-[-.04em]">{displayRange(start, end)}</h1>
      </header>
      <BudgetSummary budget={budget} deposit={cycle.depositAmount} />
      <BudgetBreakdown deposit={cycle.depositAmount} budget={budget} ended={budget.safePerDay === null} />
      <PaceChart
        data={dailyPace({
          startsOn: start,
          endsOn: end,
          today,
          depositAmount: cycle.depositAmount,
          targets: cycle.dailyTargets.map((target) => ({ ...target, targetOn: dayKey(target.targetOn) })),
          extras: cycle.extraExpenses.map((expense) => ({ amount: expense.amount, spentOn: dayKey(expense.spentOn) })),
        })}
      />
      <section>
        <h2 className="section-title mb-3">Target harian</h2>
        {groups.size ? (
          <div className="glass px-3 py-1">
            {Array.from(groups, ([date, targets]) => {
              const paid = targets.filter((target) => target.paidAt !== null).length;
              const status = paid === targets.length ? "done" : date < today ? "missed" : "open";
              return (
              <details
                key={date}
                id={`hari-${date}`}
                open={date === (typeof hari === "string" ? hari : today)}
                className="group/day scroll-mt-6 border-b border-line/10 py-1 last:border-0"
              >
                <summary className="row-press flex min-h-12 cursor-pointer list-none items-center gap-3 px-2 text-sm font-medium">
                  <span className="min-w-0 flex-1">{displayDay(date, true)}</span>
                  <span className="day-mark" data-status={status}>
                    {status === "done" && <Icon name="check" strokeWidth={3} className="h-4 w-4" />}
                  </span>
                  <span className="shrink-0 text-xs text-muted tabular-nums">{paid}/{targets.length}<span className="sr-only"> dibayar</span></span>
                  <Icon name="down" className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open/day:rotate-180" />
                </summary>
                <div className="px-2">
                  <DailyChecklist targets={targets} today={today} date={date} mascot={false} />
                </div>
              </details>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted">
            Periode jatah ini tidak memiliki rencana pengeluaran rutin.
          </p>
        )}
      </section>
      <section>
        <h2 className="section-title mb-3">Pengeluaran tambahan</h2>
        {cycle.extraExpenses.length ? (
          <div className="glass px-4">
            <ExpenseList
            cycleId={cycle.id}
            start={start}
            end={dayKey(new Date(cycle.endsOn.getTime() - DAY_MS))}
            today={today}
            expenses={cycle.extraExpenses.map((expense) => ({
              ...expense,
              spentOn: dayKey(expense.spentOn),
            }))}
          />
          </div>
        ) : (
          <p className="text-sm text-muted">
            Belum ada pengeluaran tambahan dalam periode jatah ini.
          </p>
        )}
      </section>
      {periodSavings.length > 0 && (
        <section>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="section-title">Tabungan periode ini</h2>
            <span className="text-sm font-semibold tabular-nums text-accent">{rupiah(budget.saved)}</span>
          </div>
          <ul className="glass px-3 py-1">
            {periodSavings.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 border-b border-line/10 py-1 pr-1 last:border-0">
                <Link href={`/tabungan/${entry.goalId}`} className="row-press block min-w-0 flex-1 px-1 py-2">
                  <span className="block truncate text-sm font-medium">{entry.amount < 0 ? "Tarik" : "Setor"} · {entry.goalName}</span>
                  <span className="mt-0.5 block text-xs text-muted">{displayDay(entry.savedOn)}{entry.note ? ` · ${entry.note}` : ""}</span>
                </Link>
                <span className={`shrink-0 text-sm font-semibold tabular-nums ${entry.amount < 0 ? "text-danger" : "text-accent"}`}>
                  {entry.amount < 0 ? "−" : "+"}{rupiah(Math.abs(entry.amount))}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs leading-5 text-muted">Tabungan mengurangi saldo periode, tetapi tidak dihitung sebagai pengeluaran.</p>
        </section>
      )}
    </div>
  );
}
