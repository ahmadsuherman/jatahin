import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { cycleHistory, historyReport } from "@/server/queries/history";
import { dayKey, displayDay, todayKey } from "@/lib/calendar";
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
  const filter = parseReportFilter(await searchParams);
  const [cycles, report] = await Promise.all([
    cycleHistory(user.id),
    filter.success
      ? historyReport(user.id, filter.data.view === "selected" ? filter.data.period : undefined)
      : null,
  ]);
  const unavailable = filter.success && filter.data.view === "selected"
    && report?.periods.length !== filter.data.period.length;
  const validFilter: ReportFilter = filter.success && !unavailable
    ? filter.data : { view: "all", period: [] };
  const today = todayKey();
  const running = cycles.find((cycle) => dayKey(cycle.startsOn) <= today && dayKey(cycle.endsOn) > today);
  return (
    <div className="space-y-7">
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
          />
          {!filter.success || unavailable ? (
            <p role="alert" className="rounded-2xl border border-danger/30 p-4 text-sm text-danger">
              Pilihan periode tidak tersedia. Pilih kembali periode jatahmu untuk melihat laporan.
            </p>
          ) : report && report.periods.length > 0 ? (
            <HistoryReport report={report} />
          ) : (
            <p className="text-sm text-muted">Belum ada data untuk ditampilkan. Coba muat ulang halaman.</p>
          )}
        </section>
      )}
      {cycles.length ? (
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
