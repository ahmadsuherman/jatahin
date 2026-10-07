"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "@/components/ui/app-link";
import { displayDay } from "@/lib/calendar";
import { rupiah } from "@/lib/money";
import type { HistoryReportData } from "@/domain/history-report";

export function ReportChart({ periods }: { periods: HistoryReportData["periods"] }) {
  const reducedMotion = useReducedMotion();
  const maximum = periods.reduce((value, period) => Math.max(value, period.income, period.expenses), 0);
  return (
    <figure aria-labelledby="report-chart-title" className="rounded-2xl border border-line/10 bg-surface/30 p-4">
      <figcaption id="report-chart-title" className="text-sm font-semibold">Uang masuk & keluar tiap periode</figcaption>
      <p className="mt-2 text-xs leading-5 text-muted">
        Panjang batang memakai skala yang sama, dari Rp0 sampai {rupiah(maximum)}.
      </p>
      <ul className="mt-5 space-y-6">
        {periods.map((period) => (
          <li key={period.id}>
            <Link href={`/riwayat/${period.id}`} className="text-sm font-semibold underline decoration-line/30 underline-offset-4">
              {displayDay(period.startsOn)}
              <span className="mt-1 block text-xs font-normal text-muted">Sampai sebelum {displayDay(period.endsOn)}</span>
            </Link>
            <dl className="mt-3 space-y-3">
              {[
                { label: "Uang masuk", amount: period.income, color: "bg-accent" },
                { label: "Uang keluar", amount: period.expenses, color: "bg-amber" },
              ].map((bar) => (
                <div key={bar.label}>
                  <div className="flex flex-wrap justify-between gap-x-2 gap-y-1 text-xs">
                    <dt className="text-muted">{bar.label}</dt>
                    <dd className="break-all font-medium tabular-nums">{rupiah(bar.amount)}</dd>
                  </div>
                  <div aria-hidden="true" className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-line/10">
                    <motion.div
                      className={`h-full origin-left rounded-full ${bar.color}`}
                      initial={false}
                      animate={{ scaleX: maximum === 0 ? 0 : bar.amount / maximum }}
                      transition={{ duration: reducedMotion ? 0 : 0.4, ease: "easeOut" }}
                    />
                  </div>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </figure>
  );
}
