import { notFound } from "next/navigation";
import { requireUser } from "@/server/require-user";
import { cycleDetail } from "@/server/queries/history";
import { dayKey, displayDay, todayKey, DAY_MS } from "@/lib/calendar";
import { idSchema } from "@/lib/validation";
import { calculateBudget } from "@/domain/calculate-budget";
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
  const budget = calculateBudget({
    depositAmount: cycle.depositAmount,
    startsOn: start,
    endsOn: end,
    today,
    targets: cycle.dailyTargets,
    extras: cycle.extraExpenses,
  });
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
    </div>
  );
}
