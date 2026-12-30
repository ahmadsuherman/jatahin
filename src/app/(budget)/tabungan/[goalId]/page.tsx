import { notFound } from "next/navigation";
import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { savingsOverview } from "@/server/queries/savings";
import { idSchema } from "@/lib/validation";
import { displayDay, DAY_MS, parseDay } from "@/lib/calendar";
import { Icon } from "@/components/ui/icon";
import { KikiMoodIcon } from "@/components/mascot/kiki-head";
import { AmountVisibility, AmountVisibilityToggle } from "@/features/budget/amount-visibility";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { GoalRing } from "@/features/savings/goal-ring";
import { statusLabel } from "@/features/savings/status";
import { DepositForm } from "@/features/savings/deposit-form";
import { SavingsChart } from "@/features/savings/savings-chart";
import { Savers } from "@/features/savings/savers";
import { ArchiveGoalButton, DeleteDepositButton, GoalEditForm } from "@/features/savings/goal-manage";
import { savingsHistory } from "@/domain/savings";

const inviteDate = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long" });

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
  const shared = goal.people.length > 1;
  const facts = [
    { label: shared ? "Bagianmu hari ini" : "Jatah nabung hari ini", value: <BudgetAmount amount={evaluation.dueToday} /> },
    { label: "Sisa waktu", value: `${evaluation.daysLeft} hari` },
    { label: shared ? "Rencana per orang" : "Rencana awal", value: <><BudgetAmount amount={evaluation.plannedPerDay} />/hari</> },
  ];
  return (
    <AmountVisibility>
      <div className="space-y-8">
        <header>
          <Link href="/tabungan" className="secondary !min-h-10 !gap-1.5 !rounded-xl !px-3 !py-1.5 text-xs">
            <Icon name="back" className="h-4 w-4" />
            Tabungan
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <h1 className="page-title min-w-0">{goal.name}</h1>
            <span className={`rounded-lg px-2 py-1 text-[0.6875rem] font-semibold ${goal.archived ? "bg-line/10 text-muted" : badge.className}`}>
              {goal.archived ? "Diarsipkan" : badge.label}
            </span>
          </div>
          <p className="mt-2 text-sm text-muted">Target {displayDay(input.targetOn, true)}</p>
        </header>
        <section aria-label="Kemajuan target" className="space-y-3.5">
          <div className="hero-card">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-hero-muted">Terkumpul</p>
              <AmountVisibilityToggle className="hero-key" />
            </div>
            <p className="mt-1 break-words text-[min(2rem,10vw)] font-semibold leading-tight tracking-[-.055em] tabular-nums min-[360px]:text-[min(2.5rem,10.7vw)]"><BudgetAmount amount={evaluation.saved} /></p>
            <div className="mt-4 flex items-center gap-4">
              <GoalRing hero progress={evaluation.progress} status={evaluation.status} className="h-[4.5rem] w-[4.5rem]" />
              <div className="min-w-0 text-sm leading-6 tabular-nums">
                <p className="text-hero-muted">dari <BudgetAmount amount={input.targetAmount} /></p>
                <p className="font-semibold">{evaluation.remaining > 0 ? <>Kurang <BudgetAmount amount={evaluation.remaining} /></> : "Target terkumpul penuh"}</p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 border-t border-hero-ink/15 pt-4 text-sm">
              {facts.map((fact) => (
                <div key={fact.label} className="first:col-span-2">
                  <dt className="text-xs text-hero-muted">{fact.label}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          {evaluation.status === "tercapai" && !goal.archived && (
            <div className="kiki-card !gap-3 !p-4">
              <KikiMoodIcon mood="proud" size={56} className="shrink-0" />
              <div className="min-w-0 text-sm">
                <p className="font-semibold">Target tercapai!</p>
                <p className="mt-0.5 leading-6 text-muted">{shared ? "Kalian berhasil mengumpulkannya bersama." : "Kamu berhasil mengumpulkannya."} Kiki bangga.</p>
              </div>
            </div>
          )}
          {evaluation.status === "tertinggal" && (
            <p className="rounded-2xl bg-amber/10 px-4 py-3 text-xs leading-5 text-amber">
              Sedikit tertinggal dari rencana. Jatah nabung hari ini sudah disesuaikan agar target tetap tercapai tepat waktu.
            </p>
          )}
          {evaluation.status === "terlewat" && (
            <p className="rounded-2xl bg-danger/10 px-4 py-3 text-xs leading-5 text-danger">
              Tanggal target sudah lewat. {goal.owner ? "Ubah tanggal target di bawah untuk menyusun ulang jatah nabungmu." : "Minta pemilik tabungan mengubah tanggal targetnya."}
            </p>
          )}
        </section>
        {!goal.archived && (
          <section aria-labelledby="deposit-title" className="glass space-y-4 p-5">
            <h2 id="deposit-title" className="section-title">Catat setoran</h2>
            <DepositForm goalId={goal.id} suggested={open ? evaluation.dueToday : 0} today={today} startsOn={input.startsOn} />
          </section>
        )}
        {(!goal.archived || shared) && (
          <Savers
            goalId={goal.id}
            goalName={goal.name}
            owner={goal.owner}
            archived={goal.archived}
            people={goal.people}
            leftover={evaluation.saved - goal.people.reduce((total, person) => total + person.contributed, 0)}
            inviteUntil={goal.inviteUntil ? inviteDate.format(goal.inviteUntil) : null}
          />
        )}
        <SavingsChart points={savingsHistory(input, today)} target={input.targetAmount} />
        <section aria-labelledby="deposit-history">
          <h2 id="deposit-history" className="section-title mb-3">Riwayat setoran</h2>
          {goal.deposits.length ? (
            <ul className="glass px-4 py-1">
              {goal.deposits.map((deposit) => {
                const kind = deposit.amount < 0 ? "Tarik" : "Setor";
                return (
                  <li key={deposit.id} className="flex flex-wrap items-center gap-3 border-b border-line/10 py-3 last:border-0">
                    <div className="min-w-0 flex-1">
                      <p className={`font-semibold tabular-nums ${deposit.amount < 0 ? "text-danger" : "text-accent"}`}>
                        {deposit.amount < 0 ? "−" : "+"}<BudgetAmount amount={Math.abs(deposit.amount)} />
                      </p>
                      <p className="mt-0.5 text-xs text-muted">{input.share && `${deposit.mine ? "Kamu" : deposit.author} · `}{kind} · {displayDay(deposit.savedOn)}</p>
                      {deposit.note && <p className="mt-0.5 break-words text-xs text-muted">{deposit.note}</p>}
                    </div>
                    {deposit.mine && <DeleteDepositButton id={deposit.id} label={`${deposit.amount < 0 ? "penarikan" : "setoran"} ${displayDay(deposit.savedOn)}`} />}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted">
              Belum ada setoran{input.initialAmount > 0 ? <> selain dana awal <BudgetAmount amount={input.initialAmount} /></> : ""}.
            </p>
          )}
        </section>
        {goal.owner && !goal.archived && (
          <details className="group">
            <summary className="secondary w-full cursor-pointer list-none">
              <Icon name="edit" className="h-4 w-4 text-accent" />
              <span className="flex-1 text-left">Ubah target</span>
              <Icon name="down" className="h-4 w-4 text-muted transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="glass mt-4 p-5">
              <GoalEditForm
                goal={{ id: goal.id, version: goal.version, name: goal.name, targetAmount: input.targetAmount, targetOn: input.targetOn }}
                tomorrow={tomorrow}
              />
            </div>
          </details>
        )}
        {goal.owner && <ArchiveGoalButton id={goal.id} version={goal.version} archived={goal.archived} />}
      </div>
    </AmountVisibility>
  );
}
