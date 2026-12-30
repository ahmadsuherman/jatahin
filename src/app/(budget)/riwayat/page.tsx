import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { cycleDetail, cycleHistory, historyReport } from "@/server/queries/history";
import { dayKey, displayDay, displayRange, todayKey } from "@/lib/calendar";
import { idSchema } from "@/lib/validation";
import { createHistoryReport } from "@/domain/history-report";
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
  const [cycles, allPeriods, savings] = await Promise.all([
    cycleHistory(user.id),
    historyReport(user.id),
    savingsOverview(user.id),
  ]);
  // Daftar periode selalu butuh semua angka, jadi filter cukup menyaring laporan yang sama.
  const chosen = filter.success && filter.data.view === "selected" ? filter.data.period : null;
  const report = !filter.success ? null
    : chosen ? createHistoryReport(allPeriods.periods.filter((period) => chosen.includes(period.id)))
    : allPeriods;
  const spentByCycle = new Map(allPeriods.periods.map((period) => [period.id, period.expenses]));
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
    <div className="space-y-8">
      <ScrollMemory storageKey="riwayat" />
      <header>
        <p className="text-sm text-muted">Setiap periode jatah, ada ceritanya</p>
        <h1 className="page-title mt-1">Riwayat jatahmu.</h1>
      </header>
      {cycles.length > 0 && !running && <NewCycleButton />}
      {cycles.length > 0 && (
        <section aria-labelledby="history-report-title" className="space-y-4">
          <h2 id="history-report-title" className="section-title">Laporan uang masuk &amp; keluar</h2>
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
      {cycles.length > 0 && (
        <nav aria-label="Tampilan riwayat" className="grid grid-cols-2 gap-2.5">
          {([["daftar", "Daftar", "list"], ["kalender", "Kalender", "calendar"]] as const).map(([mode, label, icon]) => {
            const active = (mode === "kalender") === calendarMode;
            return (
              <Link
                key={mode}
                scroll={false}
                href={historyHref(mode, mode === "kalender" ? calendarCycle?.id : undefined)}
                aria-current={active ? "page" : undefined}
                className="tile choice flex min-h-12 items-center justify-center gap-2 text-sm font-medium"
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
          endsOn={dayKey(calendarCycle.endsOn)}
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
          <h2 id="history-list-title" className="section-title mb-3">Daftar periode jatah</h2>
          <div className="space-y-3.5">
            {cycles.map((cycle) => {
              const active = cycle.id === running?.id;
              const spent = spentByCycle.get(cycle.id) ?? 0;
              const over = spent > cycle.depositAmount;
              const used = cycle.depositAmount ? Math.min(100, (spent / cycle.depositAmount) * 100) : spent ? 100 : 0;
              return (
                <Link key={cycle.id} href={`/riwayat/${cycle.id}`} className="tile block p-4">
                  {active && <span className="mb-2 inline-block rounded-lg bg-accent/15 px-2 py-1 text-[0.6875rem] font-semibold text-accent">Sedang berjalan</span>}
                  <span className="flex items-center gap-3">
                    <span className="min-w-0 flex-1 text-sm font-semibold">{displayRange(dayKey(cycle.startsOn), dayKey(cycle.endsOn))}</span>
                    <Icon name="chevron" className="h-4 w-4 shrink-0 text-muted" />
                  </span>
                  <span aria-hidden="true" className="mt-3 block h-2.5 rounded-[4px] bg-line/10">
                    <span className={`block h-full rounded-[4px] ${over ? "bg-danger" : "bg-accent"}`} style={{ width: `${used}%` }} />
                  </span>
                  <span className="mt-2 block text-xs leading-5 text-muted tabular-nums">
                    Terpakai <span className={`font-semibold ${over ? "text-danger" : "text-ink"}`}>{rupiah(spent)}</span> dari {rupiah(cycle.depositAmount)}
                  </span>
                  <span className="block text-xs leading-5 text-muted">
                    {cycle._count.dailyTargets} target · {cycle._count.extraExpenses} tambahan
                  </span>
                </Link>
              );
            })}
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
      {(savings.goals.length > 0 || recentSavings.length > 0) && (
        <AmountVisibility>
          <section aria-labelledby="history-savings-title">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id="history-savings-title" className="section-title">Tabungan</h2>
                <p className="mt-1 text-sm text-muted">
                  Terkumpul <span className="font-semibold text-ink tabular-nums"><BudgetAmount amount={savings.totalSaved} /></span>
                  {" "}dari {savings.goals.filter((goal) => !goal.archived).length} target
                  {savings.achieved.length > 0 && ` · ${savings.achieved.length} tercapai`}
                </p>
              </div>
              <Link href="/tabungan" className="secondary !min-h-9 shrink-0 !gap-1 !rounded-xl !px-3 !py-1 text-xs">
                Buka
                <Icon name="chevron" className="h-4 w-4" />
              </Link>
            </div>
            {recentSavings.length > 0 && (
              <ul className="glass mt-3 px-3 py-1 text-sm">
                {recentSavings.map((entry) => (
                  <li key={entry.id} className="border-b border-line/10 py-1 last:border-0">
                    <Link href={entry.href} className="row-press flex min-h-14 items-center justify-between gap-3 px-1">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{entry.amount < 0 ? "Tarik" : "Setor"} · {entry.goalName}</span>
                        <span className="mt-0.5 block text-xs text-muted">{displayDay(entry.savedOn)}</span>
                      </span>
                      <span className={`shrink-0 font-semibold tabular-nums ${entry.amount < 0 ? "text-danger" : "text-accent"}`}>
                        {entry.amount < 0 ? "−" : "+"}<BudgetAmount amount={Math.abs(entry.amount)} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </AmountVisibility>
      )}
      {running && <NewCycleButton endsOn={dayKey(running.endsOn)} />}
    </div>
  );
}
