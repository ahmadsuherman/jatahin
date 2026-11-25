import { notFound } from "next/navigation";
import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { savingsOverview } from "@/server/queries/savings";
import { idSchema } from "@/lib/validation";
import { displayDay, DAY_MS, parseDay } from "@/lib/calendar";
import { Icon } from "@/components/ui/icon";
import { AmountVisibility, AmountVisibilityToggle } from "@/features/budget/amount-visibility";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { GoalProgress } from "@/features/savings/goal-card";
import { statusLabel } from "@/features/savings/status";
import { DepositForm } from "@/features/savings/deposit-form";
import { SavingsChart } from "@/features/savings/savings-chart";
import { ArchiveGoalButton, DeleteDepositButton, GoalEditForm } from "@/features/savings/goal-manage";
import { savingsHistory } from "@/domain/savings";

export default async function GoalDetail({ params }: { params: Promise<{ goalId: string }> }) {
  const user = await requireUser();
  const { goalId } = await params;
  if (!idSchema.safeParse(goalId).success) notFound();
  const overview = await savingsOverview(user.id);
  const goal = overview.goals.find((item) => item.id === goalId);
  if (!goal) notFound();
  const { evaluation, input } = goal;
  const today = overview.today;
  const badge = statusLabel[evaluation.status];
  const tomorrow = new Date(parseDay(today).getTime() + DAY_MS).toISOString().slice(0, 10);
  const open = !goal.archived && evaluation.status !== "tercapai";
  return (
    <AmountVisibility>
      <div className="space-y-7">
        <header>
          <Link href="/tabungan" className="-ml-1 inline-flex min-h-11 items-center gap-1 text-[15px] font-medium text-accent">
            <Icon name="back" className="h-5 w-5" />
            Tabungan
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="page-title">{goal.name}</h1>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge.className}`}>
              {goal.archived ? "Diarsipkan" : badge.label}
            </span>
          </div>
          <p className="mt-2 text-sm text-muted">Target {displayDay(input.targetOn, true)}</p>
        </header>
        <section className="glass space-y-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Terkumpul</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums"><BudgetAmount amount={evaluation.saved} /></p>
              <p className="mt-1 text-sm text-muted">dari <BudgetAmount amount={input.targetAmount} /> · {Math.floor(evaluation.progress * 100)}%</p>
            </div>
            <AmountVisibilityToggle />
          </div>
          <GoalProgress progress={evaluation.progress} status={evaluation.status} />
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl border border-line/10 bg-surface/40 p-3">
              <dt className="text-xs text-muted">Jatah nabung hari ini</dt>
              <dd className="mt-1 font-semibold tabular-nums"><BudgetAmount amount={evaluation.dueToday} /></dd>
            </div>
            <div className="rounded-2xl border border-line/10 bg-surface/40 p-3">
              <dt className="text-xs text-muted">Sisa</dt>
              <dd className="mt-1 font-semibold tabular-nums"><BudgetAmount amount={evaluation.remaining} /></dd>
            </div>
            <div className="rounded-2xl border border-line/10 bg-surface/40 p-3">
              <dt className="text-xs text-muted">Sisa waktu</dt>
              <dd className="mt-1 font-semibold tabular-nums">{evaluation.daysLeft} hari</dd>
            </div>
            <div className="rounded-2xl border border-line/10 bg-surface/40 p-3">
              <dt className="text-xs text-muted">Rencana awal</dt>
              <dd className="mt-1 font-semibold tabular-nums"><BudgetAmount amount={evaluation.plannedPerDay} />/hari</dd>
            </div>
          </dl>
          {evaluation.status === "tertinggal" && (
            <p className="rounded-xl bg-amber/10 px-3 py-2 text-xs leading-5 text-amber">
              Sedikit tertinggal dari rencana. Jatah nabung hari ini sudah disesuaikan agar target tetap tercapai tepat waktu.
            </p>
          )}
          {evaluation.status === "terlewat" && (
            <p className="rounded-xl bg-danger/10 px-3 py-2 text-xs leading-5 text-danger">
              Tanggal target sudah lewat. Ubah tanggal target di bawah untuk menyusun ulang jatah nabungmu.
            </p>
          )}
        </section>
        {!goal.archived && (
          <section aria-labelledby="deposit-title" className="glass space-y-4 p-5">
            <h2 id="deposit-title" className="section-title">Catat setoran</h2>
            <DepositForm goalId={goal.id} suggested={open ? evaluation.dueToday : 0} today={today} startsOn={input.startsOn} />
          </section>
        )}
        <SavingsChart points={savingsHistory(input, today)} target={input.targetAmount} />
        <section aria-labelledby="deposit-history">
          <h2 id="deposit-history" className="section-title mb-3">Riwayat setoran</h2>
          {goal.deposits.length ? (
            <ul className="border-y border-line/10">
              {goal.deposits.map((deposit) => (
                <li key={deposit.id} className="flex items-center justify-between gap-3 border-b border-line/10 py-3 last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{deposit.amount < 0 ? "Tarik" : "Setor"} · {displayDay(deposit.savedOn)}</p>
                    {deposit.note && <p className="mt-0.5 break-words text-xs text-muted">{deposit.note}</p>}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className={`text-sm font-semibold tabular-nums ${deposit.amount < 0 ? "text-danger" : "text-accent"}`}>
                      {deposit.amount < 0 ? "−" : "+"}<BudgetAmount amount={Math.abs(deposit.amount)} />
                    </span>
                    <DeleteDepositButton id={deposit.id} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">
              Belum ada setoran{input.initialAmount > 0 ? <> selain dana awal <BudgetAmount amount={input.initialAmount} /></> : ""}.
            </p>
          )}
        </section>
        {!goal.archived && (
          <details className="rounded-2xl border border-line/10 px-4">
            <summary className="cursor-pointer py-3 text-sm font-medium">Ubah target</summary>
            <div className="pb-4">
              <GoalEditForm
                goal={{ id: goal.id, version: goal.version, name: goal.name, targetAmount: input.targetAmount, targetOn: input.targetOn }}
                tomorrow={tomorrow}
              />
            </div>
          </details>
        )}
        <ArchiveGoalButton id={goal.id} version={goal.version} archived={goal.archived} />
      </div>
    </AmountVisibility>
  );
}
