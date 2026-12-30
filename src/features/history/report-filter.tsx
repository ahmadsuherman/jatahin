"use client";

import { useState } from "react";
import { displayRange } from "@/lib/calendar";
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
  const changed = view !== initial.view
    || (view === "selected" && (selected.length !== initial.period.length || selected.some((id) => !initial.period.includes(id))));

  function toggle(id: string) {
    setSelected((previous) => previous.includes(id)
      ? previous.filter((value) => value !== id) : [...previous, id]);
  }

  return (
    <form action="/riwayat" method="get" aria-label="Filter laporan">
      {Object.entries(preserve).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <fieldset>
        <legend className="sr-only">Periode yang ingin dilihat</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {([["all", "Semua periode"], ["selected", "Pilih periode"]] as const).map(([value, label]) => (
            <label key={value} className="tile choice press relative flex min-h-11 cursor-pointer items-center justify-center px-3 text-sm font-medium">
              <input type="radio" name="view" value={value} checked={view === value} onChange={() => setView(value)} className="choice-input" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {view === "selected" && (
        <fieldset className="mt-5">
          <legend className="text-xs leading-5 text-muted">Pilih satu atau beberapa periode, hingga 100 sekaligus.</legend>
          <div className="mt-2 max-h-64 space-y-2.5 overflow-y-auto px-0.5 pb-2 pt-0.5">
            {periods.map((period) => (
              <label key={period.id} className="tile choice press relative flex min-h-11 cursor-pointer items-center px-4 text-sm">
                <input type="checkbox" name="period" value={period.id} checked={selected.includes(period.id)} onChange={() => toggle(period.id)} className="choice-input" />
                {displayRange(period.startsOn, period.endsOn)}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {changed && <button type="submit" disabled={!valid} className="primary mt-4 w-full">Tampilkan laporan</button>}
    </form>
  );
}
