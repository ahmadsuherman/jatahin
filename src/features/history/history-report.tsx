import { rupiah } from "@/lib/money";
import type { HistoryReportData } from "@/domain/history-report";
import { periodBars } from "@/domain/report-charts";
import { PeriodBarChart } from "./period-bar-chart";

export function HistoryReport({ report, saved = 0 }: { report: HistoryReportData; saved?: number }) {
  return (
    <div className="space-y-5" aria-label="Hasil laporan">
      <p className="text-xs text-muted">Laporan dari {report.periods.length} periode jatah.</p>
      <dl className="overflow-hidden rounded-2xl border border-line/10 bg-surface/40">
        {[
          { label: "Total uang masuk", value: report.income, className: "text-accent" },
          { label: "Total uang keluar", value: report.expenses, className: "text-ink" },
          { label: "Selisih uang masuk & keluar", value: report.balance, className: report.balance < 0 ? "text-danger" : "text-accent" },
        ].map((item) => (
          <div key={item.label} className="border-b border-line/10 px-4 py-4 last:border-0">
            <dt className="text-xs text-muted">{item.label}</dt>
            <dd className={`mt-1 break-all text-xl font-semibold tracking-tight tabular-nums ${item.className}`}>{rupiah(item.value)}</dd>
          </div>
        ))}
      </dl>
      <details className="rounded-2xl border border-line/10 px-4">
        <summary className="cursor-pointer py-3 text-sm font-medium">Rincian pengeluaran</summary>
        <dl className="space-y-3 pb-4 text-sm">
          <div className="flex flex-wrap justify-between gap-2"><dt className="text-muted">Rutin yang sudah dibayar</dt><dd className="tabular-nums">{rupiah(report.routineExpenses)}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt className="text-muted">Pengeluaran tambahan</dt><dd className="tabular-nums">{rupiah(report.extraExpenses)}</dd></div>
          {saved !== 0 && (
            <div className="border-t border-line/10 pt-3">
              <div className="flex flex-wrap justify-between gap-2"><dt className="text-muted">Disisihkan untuk tabungan</dt><dd className="tabular-nums">{rupiah(saved)}</dd></div>
              <p className="mt-1 text-xs leading-5 text-muted">Tabungan tidak dihitung sebagai uang keluar, tetapi mengurangi saldo periode.</p>
            </div>
          )}
        </dl>
      </details>
      <PeriodBarChart data={periodBars(report.periods)} />
    </div>
  );
}
