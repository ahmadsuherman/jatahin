import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { activeCycle } from "@/server/queries/cycles";
import { todayKey, dayKey, displayDay, DAY_MS } from "@/lib/calendar";
import { DailyChecklist } from "@/features/targets/daily-checklist";
import { ExpenseList } from "@/features/expenses/expense-list";
import { EmptyState } from "@/components/ui/empty-state";
import { savingsChecklist, savingsOverview } from "@/server/queries/savings";
import { SavingsChecklist } from "@/features/savings/savings-checklist";
import { AmountVisibility } from "@/features/budget/amount-visibility";
export default async function Today() {
  const user = await requireUser(),
    cycle = await activeCycle(user.id),
    today = todayKey();
  if (!cycle)
    return (
      <EmptyState
        title="Belum ada periode jatah berjalan."
        description="Mulai periode jatah agar pengeluaran rutinmu punya rencana harian."
        href="/cycle/baru"
        action="Mulai periode jatah"
      />
    );
  const savingItems = savingsChecklist(await savingsOverview(user.id));
  const targets = cycle.dailyTargets.filter(
    (target) => dayKey(target.targetOn) === today,
  );
  const overdue = cycle.dailyTargets.filter(
    (target) => dayKey(target.targetOn) < today && target.paidAt === null,
  );
  const extras = cycle.extraExpenses
    .filter((expense) => dayKey(expense.spentOn) === today)
    .map((expense) => ({ ...expense, spentOn: dayKey(expense.spentOn) }));
  return (
    <div className="space-y-7">
      <header>
        <p className="eyebrow">{displayDay(today, true)}</p>
        <h1 className="page-title mt-3">Satu per satu, selesai.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Centang yang sudah dibayar. Nominal aktual bisa kamu sesuaikan
          setelahnya.
        </p>
      </header>
      <section className="glass p-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="section-title">Rencana hari ini</h2>
          <span className="text-xs text-muted">
            {targets.filter((target) => target.paidAt !== null).length}/
            {targets.length} dibayar
          </span>
        </div>
        <DailyChecklist targets={targets} today={today} extras={extras} />
        {!targets.length && (
          <p className="py-5 text-sm text-muted">
            Tidak ada pengeluaran rutin terjadwal hari ini.
          </p>
        )}
      </section>
      {overdue.length > 0 && (
        <section className="rounded-2xl border border-amber/25 bg-amber/5 p-5">
          <h2 className="section-title">Masih belum tercatat</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            {overdue.length} target dari hari sebelumnya masih dicadangkan.
            Periksa dan catat pembayaran melalui riwayat.
          </p>
          <Link
            className="mt-3 inline-block text-sm font-medium text-accent"
            href={`/riwayat/${cycle.id}`}
          >
            Periksa target sebelumnya →
          </Link>
        </section>
      )}
      <section>
        <div className="mb-3 flex justify-between">
          <h2 className="section-title">Di luar rencana</h2>
          <Link href="/tambah" className="text-sm font-medium text-accent">
            Tambah
          </Link>
        </div>
        {extras.length ? (
          <ExpenseList
            expenses={extras}
            cycleId={cycle.id}
            start={dayKey(cycle.startsOn)}
            end={dayKey(new Date(cycle.endsOn.getTime() - DAY_MS))}
            today={today}
          />
        ) : (
          <p className="text-sm text-muted">
            Belum ada pengeluaran tambahan hari ini.
          </p>
        )}
      </section>
      {savingItems.length > 0 && (
        <AmountVisibility>
          <SavingsChecklist items={savingItems} today={today} />
        </AmountVisibility>
      )}
    </div>
  );
}
