import { Icon } from "@/components/ui/icon";
import { rupiah } from "@/lib/money";
import type { HistoryReportData } from "@/domain/history-report";
import { periodBars } from "@/domain/report-charts";
import { PeriodBarChart } from "./period-bar-chart";

export function HistoryReport({ report, saved = 0 }: { report: HistoryReportData; saved?: number }) {
  const short = report.balance < 0;
  const largest = Math.max(report.income, report.expenses, 1);
  const flows = [
    { label: "Total uang masuk", value: report.income, bar: "bg-hero-ink/85" },
    { label: "Total uang keluar", value: report.expenses, bar: "bg-hero-warm" },
  ];
  return (
    <div className="space-y-7" aria-label="Hasil laporan">
      <div className="hero-card">
        <dl>
          <div>
            <dt className="text-sm font-medium text-hero-muted">Selisih uang masuk &amp; keluar</dt>
            <dd className={`mt-1 break-words text-[min(1.875rem,9.4vw)] font-semibold min-[360px]:text-4xl leading-tight tracking-[-.05em] tabular-nums ${short ? "text-hero-warn" : ""}`}>{rupiah(report.balance)}</dd>
          </div>
          {flows.map((flow) => (
            <div key={flow.label} className="mt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <dt className="text-xs text-hero-muted">{flow.label}</dt>
                <dd className="font-semibold tabular-nums">{rupiah(flow.value)}</dd>
              </div>
              <span aria-hidden="true" className="mt-1.5 block h-2.5 rounded-[4px] bg-hero-ink/15">
                <span className={`block h-full rounded-[4px] ${flow.bar}`} style={{ width: `${(flow.value / largest) * 100}%` }} />
              </span>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs leading-5 text-hero-muted">
          Dari {report.periods.length} periode. Uang masuk adalah jatah awal; uang keluar adalah rutin yang sudah dibayar dan pengeluaran tambahan.
        </p>
      </div>
      <PeriodBarChart key={report.periods.map((period) => period.id).join()} data={periodBars(report.periods)} />
      <details className="group">
        <summary className="secondary w-full cursor-pointer list-none">
          <span className="flex-1 text-left">Rincian pengeluaran</span>
          <Icon name="down" className="h-4 w-4 text-muted transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <dl className="space-y-3 px-1 pt-5 text-sm">
          <div className="flex flex-wrap justify-between gap-2"><dt className="text-muted">Rutin yang sudah dibayar</dt><dd className="font-medium tabular-nums">{rupiah(report.routineExpenses)}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt className="text-muted">Pengeluaran tambahan</dt><dd className="font-medium tabular-nums">{rupiah(report.extraExpenses)}</dd></div>
          {saved !== 0 && (
            <div className="border-t border-line/10 pt-3">
              <div className="flex flex-wrap justify-between gap-2"><dt className="text-muted">Disisihkan untuk tabungan</dt><dd className="font-medium tabular-nums">{rupiah(saved)}</dd></div>
              <p className="mt-1 text-xs leading-5 text-muted">Tabungan tidak dihitung sebagai uang keluar, tetapi mengurangi saldo periode.</p>
            </div>
          )}
        </dl>
      </details>
    </div>
  );
}
