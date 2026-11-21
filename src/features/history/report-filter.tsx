"use client";

import { useState } from "react";
import { displayDay } from "@/lib/calendar";
import { reportFilterSchema, type ReportFilter } from "./schema";

interface PeriodOption {
  id: string;
  startsOn: string;
  endsOn: string;
}

export function ReportFilterForm({ periods, initial, preserve = {} }: {
  periods: readonly PeriodOption[];
  initial: ReportFilter;
  // Parameter URL lain (mis. mode kalender) yang ikut terkirim saat filter diterapkan.
  preserve?: Record<string, string>;
}) {
  const [view, setView] = useState(initial.view);
  const [selected, setSelected] = useState(initial.period);
  const valid = reportFilterSchema.safeParse({ view, period: view === "all" ? [] : selected }).success;

  function toggle(id: string) {
    setSelected((previous) => previous.includes(id)
      ? previous.filter((value) => value !== id) : [...previous, id]);
  }

  return (
    <form action="/riwayat" method="get" aria-label="Filter laporan" className="rounded-2xl border border-line/15 bg-surface/40 p-4">
      {Object.entries(preserve).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <fieldset>
        <legend className="text-sm font-semibold">Periode yang ingin dilihat</legend>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input type="radio" name="view" value="all" checked={view === "all"} onChange={() => setView("all")} className="h-4 w-4 accent-accent" />
            Semua periode
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input type="radio" name="view" value="selected" checked={view === "selected"} onChange={() => setView("selected")} className="h-4 w-4 accent-accent" />
            Pilih periode
          </label>
        </div>
      </fieldset>
      {view === "selected" && (
        <fieldset className="mt-3">
          <legend className="text-xs leading-5 text-muted">Pilih satu atau beberapa periode, hingga 100 sekaligus.</legend>
          <div className="mt-2 max-h-60 space-y-1 overflow-y-auto rounded-xl border border-line/10 p-2">
            {periods.map((period) => (
              <label key={period.id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-accent/5">
                <input type="checkbox" name="period" value={period.id} checked={selected.includes(period.id)} onChange={() => toggle(period.id)} className="mt-1 h-4 w-4 shrink-0 accent-accent" />
                <span className="text-sm leading-5">
                  {displayDay(period.startsOn)}
                  <span className="block text-xs text-muted">Sampai sebelum {displayDay(period.endsOn)}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <button type="submit" disabled={!valid} className="secondary mt-3 w-full">Tampilkan laporan</button>
    </form>
  );
}
