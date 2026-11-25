import { notFound } from "next/navigation";
import { requireUser } from "@/server/require-user";
import { cycleDetail } from "@/server/queries/history";
import { dayKey, displayDay, todayKey, DAY_MS } from "@/lib/calendar";
import { idSchema } from "@/lib/validation";
import { calculateBudget } from "@/domain/calculate-budget";
import { cycleSavings, savingEntries, savingsOverview } from "@/server/queries/savings";
import Link from "@/components/ui/app-link";
import { rupiah } from "@/lib/money";
import { BudgetSummary } from "@/components/budget-summary";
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
    <div className="space-y-7">
      <header>
        <p className="eyebrow">Rincian periode jatah</p>
        <h1 className="page-title mt-3">{displayDay(cycle.startsOn)}</h1>
        <p className="mt-3 text-sm text-muted">
          Sampai sebelum {displayDay(cycle.endsOn)}.
        </p>
      </header>
      <BudgetSummary budget={budget} />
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
        <h2 className="section-title mb-4">Target harian</h2>
        {groups.size ? (
          <div className="space-y-3">
            {Array.from(groups, ([date, targets]) => (
              <details
                key={date}
                id={`hari-${date}`}
                open={date === (typeof hari === "string" ? hari : today)}
                className="rounded-2xl border border-line/10 bg-surface/30 px-5"
              >
                <summary className="cursor-pointer py-4 text-sm font-medium">
                  {displayDay(date, true)}
                  <span className="ml-2 text-xs text-muted">
                    {targets.filter((target) => target.paidAt !== null).length}/
                    {targets.length} dibayar
                  </span>
                </summary>
                <DailyChecklist
                  targets={targets}
                  today={today}
                  date={date}
                  extras={cycle.extraExpenses.filter(
                    (expense) => dayKey(expense.spentOn) === date,
                  )}
                />
              </details>
            ))}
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
          <ul className="border-y border-line/10">
            {periodSavings.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 border-b border-line/10 py-3 last:border-0">
                <Link href={`/tabungan/${entry.goalId}`} className="min-w-0">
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
