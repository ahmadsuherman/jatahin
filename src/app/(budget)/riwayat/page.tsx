import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { cycleDetail, cycleHistory, historyReport } from "@/server/queries/history";
import { dayKey, displayDay, todayKey, DAY_MS } from "@/lib/calendar";
import { idSchema } from "@/lib/validation";
import { buildPeriodCalendar } from "@/domain/period-calendar";
import { PeriodCalendar } from "@/features/history/period-calendar";
import { ScrollMemory } from "@/features/history/scroll-memory";
import { savingEntries, savingsOverview } from "@/server/queries/savings";
import { AmountVisibility } from "@/features/budget/amount-visibility";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { rupiah } from "@/lib/money";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { ReportFilterForm } from "@/features/history/report-filter";
import { HistoryReport } from "@/features/history/history-report";
import { parseReportFilter, type ReportFilter } from "@/features/history/schema";
import { NewCycleButton } from "@/features/cycles/new-cycle-button";

export default async function History({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const filter = parseReportFilter(params);
  const calendarMode = params.mode === "kalender";
  const requestedPeriod = typeof params.periode === "string" && idSchema.safeParse(params.periode).success
    ? params.periode : undefined;
  const [cycles, report, savings] = await Promise.all([
    cycleHistory(user.id),
    filter.success
      ? historyReport(user.id, filter.data.view === "selected" ? filter.data.period : undefined)
      : null,
    savingsOverview(user.id),
  ]);
  const unavailable = filter.success && filter.data.view === "selected"
    && report?.periods.length !== filter.data.period.length;
  const validFilter: ReportFilter = filter.success && !unavailable
    ? filter.data : { view: "all", period: [] };
  const today = todayKey();
  const recentSavings = savingEntries(savings).slice(0, 3);
  const running = cycles.find((cycle) => dayKey(cycle.startsOn) <= today && dayKey(cycle.endsOn) > today);
  // Kalender: periode yang diminta, lalu yang sedang berjalan, lalu yang terbaru.
  const calendarIndex = calendarMode && cycles.length
    ? Math.max(0, cycles.findIndex((cycle) => cycle.id === (requestedPeriod ?? running?.id ?? cycles[0].id)))
    : -1;
  const calendarCycle = calendarIndex >= 0 ? await cycleDetail(user.id, cycles[calendarIndex].id) : null;
  const filterParams = validFilter.view === "selected"
    ? [["view", "selected"], ...validFilter.period.map((id) => ["period", id])] : [];
  const historyHref = (mode: "daftar" | "kalender", periode?: string) => {
    const query = new URLSearchParams(filterParams);
    if (mode === "kalender") query.set("mode", "kalender");
    if (periode) query.set("periode", periode);
    const text = query.toString();
    return text ? `/riwayat?${text}` : "/riwayat";
  };
  return (
    <div className="space-y-7">
      <ScrollMemory storageKey="riwayat" />
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Setiap periode jatah, ada ceritanya</p>
          <h1 className="page-title mt-3">Riwayat jatahmu.</h1>
        </div>
        <NewCycleButton endsOn={running ? dayKey(running.endsOn) : undefined} />
      </header>
      {cycles.length > 0 && (
        <section aria-labelledby="history-report-title" className="space-y-4">
          <div>
            <h2 id="history-report-title" className="section-title">Laporan uang masuk & keluar</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Uang masuk berasal dari jatah awal periode. Uang keluar mencakup pengeluaran rutin yang sudah dibayar dan pengeluaran tambahan.
            </p>
          </div>
          <ReportFilterForm
            key={JSON.stringify(validFilter)}
            periods={cycles.map((cycle) => ({
              id: cycle.id,
              startsOn: dayKey(cycle.startsOn),
              endsOn: dayKey(cycle.endsOn),
            }))}
            initial={validFilter}
            preserve={calendarMode ? { mode: "kalender", ...(calendarCycle ? { periode: calendarCycle.id } : {}) } : {}}
          />
          {!filter.success || unavailable ? (
            <p role="alert" className="rounded-2xl border border-danger/30 p-4 text-sm text-danger">
              Pilihan periode tidak tersedia. Pilih kembali periode jatahmu untuk melihat laporan.
            </p>
          ) : report && report.periods.length > 0 ? (
            <HistoryReport
              report={report}
              saved={report.periods.reduce(
                (total, period) => total + savingEntries(savings, period).reduce((sum, entry) => sum + entry.amount, 0),
                0,
              )}
            />
          ) : (
            <p className="text-sm text-muted">Belum ada data untuk ditampilkan. Coba muat ulang halaman.</p>
          )}
        </section>
      )}
      {savings.goals.length > 0 && (
        <AmountVisibility>
          <section aria-labelledby="history-savings-title" className="rounded-2xl border border-line/10 bg-surface/40 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id="history-savings-title" className="section-title">Tabungan</h2>
                <p className="mt-1 text-sm text-muted">
                  Terkumpul <span className="font-semibold text-ink tabular-nums"><BudgetAmount amount={savings.totalSaved} /></span>
                  {" "}dari {savings.goals.filter((goal) => !goal.archived).length} target
                  {savings.achieved.length > 0 && ` · ${savings.achieved.length} tercapai`}
                </p>
              </div>
              <Link href="/tabungan" className="secondary shrink-0 text-xs">
                Buka
                <Icon name="chevron" className="h-4 w-4" />
              </Link>
            </div>
            {recentSavings.length > 0 && (
              <ul className="mt-3 space-y-2 border-t border-line/10 pt-3 text-sm">
                {recentSavings.map((entry) => (
                  <li key={entry.id} className="flex justify-between gap-3">
                    <Link href={`/tabungan/${entry.goalId}`} className="min-w-0 truncate">
                      {entry.amount < 0 ? "Tarik" : "Setor"} · {entry.goalName}
                      <span className="block text-xs text-muted">{displayDay(entry.savedOn)}</span>
                    </Link>
                    <span className={`shrink-0 font-medium tabular-nums ${entry.amount < 0 ? "text-danger" : "text-accent"}`}>
                      {entry.amount < 0 ? "−" : "+"}<BudgetAmount amount={Math.abs(entry.amount)} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </AmountVisibility>
      )}
      {cycles.length > 0 && (
        <nav aria-label="Tampilan riwayat" className="flex gap-1 rounded-2xl border border-line/10 bg-surface/40 p-1">
          {([["daftar", "Daftar", "list"], ["kalender", "Kalender", "calendar"]] as const).map(([mode, label, icon]) => {
            const active = (mode === "kalender") === calendarMode;
            return (
              <Link
                key={mode}
                scroll={false}
                href={historyHref(mode, mode === "kalender" ? calendarCycle?.id : undefined)}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors ${
                  active ? "bg-surface text-ink shadow-glass" : "text-muted hover:text-ink"
                }`}
              >
                <Icon name={icon} className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
      )}
      {calendarMode && calendarCycle ? (
        <PeriodCalendar
          key={calendarCycle.id}
          cycleId={calendarCycle.id}
          startsOn={dayKey(calendarCycle.startsOn)}
          lastDay={dayKey(new Date(calendarCycle.endsOn.getTime() - DAY_MS))}
          depositAmount={calendarCycle.depositAmount}
          today={today}
          calendar={buildPeriodCalendar({
            startsOn: dayKey(calendarCycle.startsOn),
            endsOn: dayKey(calendarCycle.endsOn),
            today,
            targets: calendarCycle.dailyTargets.map((target) => ({ ...target, targetOn: dayKey(target.targetOn) })),
            extras: calendarCycle.extraExpenses.map((expense) => ({
              id: expense.id, name: expense.name, amount: expense.amount, spentOn: dayKey(expense.spentOn),
            })),
            savings: savingEntries(savings, { startsOn: dayKey(calendarCycle.startsOn), endsOn: dayKey(calendarCycle.endsOn) }),
          })}
          previousHref={cycles[calendarIndex + 1] ? historyHref("kalender", cycles[calendarIndex + 1].id) : null}
          nextHref={cycles[calendarIndex - 1] ? historyHref("kalender", cycles[calendarIndex - 1].id) : null}
        />
      ) : cycles.length ? (
        <section aria-labelledby="history-list-title">
          <h2 id="history-list-title" className="section-title mb-4">Daftar periode jatah</h2>
          <div className="border-y border-line/10">
            {cycles.map((cycle) => (
              <Link
                key={cycle.id}
                href={`/riwayat/${cycle.id}`}
                className="flex items-center justify-between gap-4 border-b border-line/10 py-6 last:border-0"
              >
                <div>
                  <span className="eyebrow !text-[10px]">
                    {dayKey(cycle.startsOn) <= today &&
                    dayKey(cycle.endsOn) > today
                      ? "Sedang berjalan"
                      : "Selesai"}
                  </span>
                  <p className="mt-2 text-sm font-semibold">
                    {displayDay(cycle.startsOn)} → {displayDay(cycle.endsOn)}
                  </p>
                  <p className="mt-2 text-xs text-muted">
                    {cycle._count.dailyTargets} target ·{" "}
                    {cycle._count.extraExpenses} tambahan
                  </p>
                </div>
                <span className="flex items-center gap-3">
                  <span className="text-sm font-medium tabular-nums">
                    {rupiah(cycle.depositAmount)}
                  </span>
                  <Icon name="chevron" className="h-5 w-5 shrink-0" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <EmptyState
          title="Catatanmu dimulai dari sini."
          description="Setelah membuat periode jatah, seluruh periode dan pengeluaranmu bisa ditelusuri di sini."
          href="/cycle/baru"
          action="Buat periode jatah"
          icon="history"
        />
      )}
    </div>
  );
}
