"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { displayDay } from "@/lib/calendar";
import { rupiah, shortRupiah } from "@/lib/money";
import type { periodBars } from "@/domain/report-charts";

const monthLabel = (day: string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", month: "short", year: "2-digit" }).format(new Date(`${day}T00:00:00Z`));

export function PeriodBarChart({ data }: { data: ReturnType<typeof periodBars> }) {
  const { bars, scale } = data;
  const title = useId();
  const [selected, setSelected] = useState(bars.length - 1);
  const track = useRef<HTMLUListElement>(null);
  // Periode terbaru ada di kanan; pada grafik panjang, mulai dari sana.
  useEffect(() => {
    if (track.current) track.current.scrollLeft = track.current.scrollWidth;
  }, []);
  const share = (value: number) => `${(value / scale.max) * 100}%`;
  const active = bars[selected];
  return (
    <figure aria-labelledby={title}>
      <figcaption id={title} className="section-title">Uang keluar tiap periode</figcaption>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] bg-accent" />Rutin dibayar</span>
        <span className="flex items-center gap-1.5"><span className="bar-extra h-2.5 w-2.5 rounded-[3px]" />Tambahan</span>
        <span className="flex items-center gap-1.5"><span className="w-3.5 border-t-2 border-dashed border-ink/60" />Jatah periode</span>
      </div>
      <div className="mt-4 flex gap-2">
        <div aria-hidden="true" className="relative mb-7 mt-2 h-40 w-10 shrink-0 text-[0.625rem] text-muted tabular-nums">
          {scale.ticks.map((tick) => (
            <span key={tick} className="absolute right-0 translate-y-1/2 leading-none" style={{ bottom: share(tick) }}>{shortRupiah(tick)}</span>
          ))}
        </div>
        <ul ref={track} className="flex min-w-0 flex-1 gap-1 overflow-x-auto pb-1">
          {bars.map((bar, index) => (
            <li key={bar.id} className="min-w-11 max-w-20 flex-1">
              <button
                type="button"
                aria-pressed={index === selected}
                aria-label={`Periode ${displayDay(bar.startsOn)}, keluar ${rupiah(bar.total)} dari ${rupiah(bar.budget)}${bar.over ? ", lewat jatah" : ""}`}
                onClick={() => setSelected(index)}
                className="bar-key w-full pt-2"
              >
                <span className="relative mx-auto flex h-40 w-6 flex-col justify-end gap-[2px]">
                  {bar.extra > 0 && <span className="bar-extra w-full rounded-t-[6px]" style={{ height: share(bar.extra) }} />}
                  {bar.routine > 0 && <span className={`w-full bg-accent ${bar.extra > 0 ? "" : "rounded-t-[6px]"}`} style={{ height: share(bar.routine) }} />}
                  <span className="absolute -inset-x-1.5 border-t-2 border-dashed border-ink/60" style={{ bottom: share(bar.budget) }} />
                </span>
                <span className="flex h-7 items-center justify-center whitespace-nowrap text-[0.6875rem]">{monthLabel(bar.startsOn)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {active && (
        <Link href={`/riwayat/${active.id}`} className="tile mt-3 flex items-center gap-3 p-4 text-sm">
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Periode {displayDay(active.startsOn)}</span>
            <span className="mt-1 block text-xs leading-5 text-muted tabular-nums">Rutin {rupiah(active.routine)} · Tambahan {rupiah(active.extra)}</span>
            <span className={`block text-xs font-semibold leading-5 tabular-nums ${active.over ? "text-danger" : "text-accent"}`}>
              {active.over ? "Lewat jatah" : "Sisa"} {rupiah(Math.abs(active.budget - active.total))}
            </span>
          </span>
          <Icon name="chevron" className="h-5 w-5 shrink-0 text-muted" />
        </Link>
      )}
    </figure>
  );
}
