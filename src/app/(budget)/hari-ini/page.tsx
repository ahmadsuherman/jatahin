import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { activeCycle } from "@/server/queries/cycles";
import { todayKey, dayKey, displayDay, DAY_MS } from "@/lib/calendar";
import { selectedDay, weekStrip } from "@/domain/week-strip";
import { calculateKikiState } from "@/domain/kiki-state";
import { KikiMascot } from "@/components/mascot/kiki-mascot";
import { DailyChecklist } from "@/features/targets/daily-checklist";
import { DayStrip, dayHref } from "@/features/targets/day-strip";
import { ExpenseList } from "@/features/expenses/expense-list";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { savingsChecklist, savingsOverview } from "@/server/queries/savings";
import { SavingsChecklist } from "@/features/savings/savings-checklist";
import { AmountVisibility } from "@/features/budget/amount-visibility";

// Hari terlewat yang tampil sebagai tombol; sisanya dibuka lewat strip atau Riwayat.
const MISSED_LIMIT = 4;

function kikiMessage(paid: number, total: number, timing: "past" | "today" | "future") {
  if (!total) return { title: "Tidak ada rencana.", description: "Tidak ada pengeluaran rutin terjadwal di hari ini." };
  if (paid === total) return { mood: "happy" as const, title: "Rantang kosong, semua beres!", description: "Semua pengeluaran rutinnya sudah dibayar." };
  if (timing === "future") return { title: "Ini rencana untuk nanti.", description: "Centang baru bisa dilakukan saat harinya tiba." };
  if (timing === "past") return { mood: "waiting" as const, title: `${total - paid} masih belum dicatat.`, description: "Sudah dibayar waktu itu? Centang sekarang." };
  return { title: `${total - paid} suap lagi.`, description: "Centang yang sudah dibayar, Kiki ikut makan." };
}

export default async function Today({ searchParams }: { searchParams: Promise<{ hari?: string | string[] }> }) {
  const [user, { hari }] = await Promise.all([requireUser(), searchParams]);
  const today = todayKey();
  const cycle = await activeCycle(user.id);
  if (!cycle)
    return (
      <EmptyState
        title="Belum ada periode jatah berjalan."
        description="Mulai periode jatah agar pengeluaran rutinmu punya rencana harian."
        href="/cycle/baru"
        action="Mulai periode jatah"
      />
    );
  const startsOn = dayKey(cycle.startsOn);
  const endsOn = dayKey(cycle.endsOn);
  const selected = selectedDay(hari, { today, startsOn, endsOn });
  const isToday = selected === today;
  const savingItems = isToday ? savingsChecklist(await savingsOverview(user.id)) : [];
  const targets = cycle.dailyTargets.filter((target) => dayKey(target.targetOn) === selected);
  const paid = targets.filter((target) => target.paidAt !== null).length;
  const missed = new Map<string, number>();
  for (const target of cycle.dailyTargets) {
    const date = dayKey(target.targetOn);
    if (date < today && date !== selected && target.paidAt === null) missed.set(date, (missed.get(date) ?? 0) + 1);
  }
  const missedDays = Array.from(missed).reverse();
  const extras = cycle.extraExpenses
    .filter((expense) => dayKey(expense.spentOn) === selected)
    .map((expense) => ({ ...expense, spentOn: dayKey(expense.spentOn) }));
  const kiki = calculateKikiState(targets, extras);
  const week = weekStrip({
    selected,
    today,
    startsOn,
    endsOn,
    targets: cycle.dailyTargets.map((target) => ({ date: dayKey(target.targetOn), paid: target.paidAt !== null })),
  });
  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm text-muted">{displayDay(selected, true)}</p>
        <h1 className="page-title mt-1">
          {isToday ? "Satu per satu, selesai." : selected < today ? "Catatan hari itu." : "Rencana berikutnya."}
        </h1>
      </header>
      <DayStrip week={week} selected={selected} today={today} />
      <section aria-labelledby="rencana-hari">
        <KikiMascot
          key={selected}
          date={selected}
          budget={kiki}
          message={kiki.overTarget ? undefined : kikiMessage(paid, targets.length, isToday ? "today" : selected < today ? "past" : "future")}
          row
        >
          {targets.length > 0 && (
            <div role="img" aria-label={`${paid} dari ${targets.length} sudah dibayar`} className="mt-4 flex gap-1">
              {targets.map((target) => (
                <span key={target.id} className="tier" data-filled={target.paidAt !== null ? "" : undefined} />
              ))}
            </div>
          )}
        </KikiMascot>
        <div className="mb-3 mt-7 flex items-baseline justify-between gap-3">
          <h2 id="rencana-hari" className="section-title">{isToday ? "Rencana hari ini" : "Rencana hari itu"}</h2>
          <span className="text-sm text-muted tabular-nums">{paid}/{targets.length} dibayar</span>
        </div>
        {targets.length ? (
          <div className="glass px-4">
            <DailyChecklist targets={targets} today={today} />
          </div>
        ) : (
          <Link href="/profil/template" className="tile flex items-center gap-4 p-4 text-sm">
            <Icon name="calendar" className="h-6 w-6 shrink-0 text-accent" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">Tidak ada pengeluaran rutin terjadwal</span>
              <span className="mt-1 block text-xs text-muted">Lihat atau atur jadwal pengeluaran rutinmu.</span>
            </span>
            <Icon name="chevron" className="h-5 w-5 shrink-0 text-muted" />
          </Link>
        )}
      </section>
      {missedDays.length > 0 && (
        <section aria-labelledby="terlewat">
          <h2 id="terlewat" className="section-title">Masih belum tercatat</h2>
          <p className="mt-1 text-sm leading-6 text-muted">Uangnya masih dicadangkan. Buka harinya, lalu centang yang sudah dibayar.</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {missedDays.slice(0, MISSED_LIMIT).map(([date, count]) => (
              <Link key={date} href={dayHref(date, today)} className="tile flex min-h-16 items-center gap-2 px-4 py-3 text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{displayDay(date).replace(/ \d{4}$/, "")}</span>
                  <span className="mt-0.5 block text-xs text-amber">{count} belum</span>
                </span>
                <Icon name="chevron" className="h-4 w-4 shrink-0 text-muted" />
              </Link>
            ))}
          </div>
          {missedDays.length > MISSED_LIMIT && (
            <Link href={`/riwayat/${cycle.id}`} className="secondary mt-3.5 w-full">
              Lihat {missedDays.length - MISSED_LIMIT} hari lainnya
            </Link>
          )}
        </section>
      )}
      <section aria-labelledby="luar-rencana">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="luar-rencana" className="section-title">Di luar rencana</h2>
          {extras.length > 0 && (
            <span className="text-sm font-semibold tabular-nums">
              <BudgetAmount amount={extras.reduce((sum, expense) => sum + expense.amount, 0)} />
            </span>
          )}
        </div>
        {extras.length > 0 && (
          <div className="glass mb-3 px-4">
            <ExpenseList
              expenses={extras}
              cycleId={cycle.id}
              start={startsOn}
              end={dayKey(new Date(cycle.endsOn.getTime() - DAY_MS))}
              today={today}
            />
          </div>
        )}
        {isToday ? (
          <Link href="/tambah" className="tile flex min-h-14 items-center gap-3 px-4 py-3 text-sm font-medium">
            <Icon name="plus" className="h-5 w-5 shrink-0 text-accent" />
            <span className="flex-1">{extras.length ? "Catat pengeluaran lain" : "Ada belanja lain? Catat di sini"}</span>
          </Link>
        ) : (
          !extras.length && <p className="text-sm text-muted">Tidak ada pengeluaran tambahan di hari ini.</p>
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
