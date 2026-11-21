"use client";

import { useId, useState } from "react";
import { displayDay } from "@/lib/calendar";
import { rupiah, shortRupiah } from "@/lib/money";
import type { periodBars } from "@/domain/report-charts";

const W = 340, H = 200, LEFT = 40, BOTTOM = 22, TOP = 8, MIN_SLOT = 44, MAX_SLOT = 72;
const monthLabel = (day: string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", month: "short", year: "2-digit" }).format(new Date(`${day}T00:00:00Z`));

export function PeriodBarChart({ data }: { data: ReturnType<typeof periodBars> }) {
  const { bars, scale } = data;
  const pattern = useId();
  const [selected, setSelected] = useState(bars.length - 1);
  // Slot melebar mengisi kartu; kalau periode banyak, grafik bisa digeser.
  const SLOT = Math.min(MAX_SLOT, Math.max(MIN_SLOT, (W - LEFT - 8) / Math.max(1, bars.length)));
  const width = Math.max(W, LEFT + bars.length * SLOT + 8);
  const plot = H - BOTTOM - TOP;
  const y = (value: number) => TOP + plot - (value / scale.max) * plot;
  const active = bars[selected];
  return (
    <figure aria-labelledby={`${pattern}-title`} className="rounded-2xl border border-line/10 bg-surface/30 p-4">
      <figcaption id={`${pattern}-title`} className="text-sm font-semibold">Uang keluar tiap periode</figcaption>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-accent" />Rutin dibayar</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-amber [background-image:repeating-linear-gradient(45deg,rgb(255_255_255/.5)_0_2px,transparent_2px_5px)]" />Tambahan</span>
        <span className="flex items-center gap-1.5"><span className="w-3.5 border-t-2 border-dashed border-ink/60" />Jatah periode</span>
      </div>
      <div className="-mx-1 mt-3 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${H}`}
          style={{ minWidth: width === W ? undefined : width }}
          className="block h-auto w-full"
          role="img"
          aria-label={`Batang uang keluar untuk ${bars.length} periode, dibanding jatah tiap periode.`}
        >
          <defs>
            <pattern id={pattern} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="5" height="5" className="fill-amber" />
              <rect width="2" height="5" fill="white" opacity=".45" />
            </pattern>
          </defs>
          {scale.ticks.map((tick) => (
            <g key={tick}>
              <line x1={LEFT} x2={width - 4} y1={y(tick)} y2={y(tick)} className="stroke-line/10" strokeWidth="1" />
              <text x={LEFT - 6} y={y(tick) + 3.5} textAnchor="end" className="fill-muted text-[10px] tabular-nums">
                {shortRupiah(tick)}
              </text>
            </g>
          ))}
          {bars.map((bar, index) => {
            const x = LEFT + index * SLOT + (SLOT - 22) / 2;
            const routineTop = y(bar.routine);
            const totalTop = y(bar.total);
            return (
              <g key={bar.id} onClick={() => setSelected(index)} className="cursor-pointer">
                <rect x={LEFT + index * SLOT} y={TOP} width={SLOT} height={plot + BOTTOM} fill="transparent" />
                {index === selected && (
                  <rect x={LEFT + index * SLOT + 2} y={TOP} width={SLOT - 4} height={plot} rx="6" className="fill-line/5" />
                )}
                {bar.routine > 0 && (
                  <rect x={x} y={routineTop} width="22" height={y(0) - routineTop} className="fill-accent" />
                )}
                {bar.extra > 0 && (
                  <path
                    d={`M${x} ${routineTop - 1}V${totalTop + 4}q0-4 4-4h14q4 0 4 4V${routineTop - 1}Z`}
                    fill={`url(#${pattern})`}
                  />
                )}
                <line
                  x1={x - 6} x2={x + 28} y1={y(bar.budget)} y2={y(bar.budget)}
                  className="stroke-ink/60" strokeWidth="2" strokeDasharray="4 3"
                />
                <text x={x + 11} y={H - 6} textAnchor="middle" className={`text-[10px] ${index === selected ? "fill-ink font-semibold" : "fill-muted"}`}>
                  {monthLabel(bar.startsOn)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {active && (
        <div className="mt-3 rounded-xl border border-line/10 bg-surface/50 p-3 text-xs" aria-live="polite">
          <p className="font-semibold">Periode {displayDay(active.startsOn)}</p>
          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
            <dt className="text-muted">Rutin dibayar</dt><dd className="text-right tabular-nums">{rupiah(active.routine)}</dd>
            <dt className="text-muted">Tambahan</dt><dd className="text-right tabular-nums">{rupiah(active.extra)}</dd>
            <dt className="text-muted">Jatah</dt><dd className="text-right tabular-nums">{rupiah(active.budget)}</dd>
            <dt className={active.over ? "text-danger" : "text-muted"}>{active.over ? "Lewat jatah" : "Sisa"}</dt>
            <dd className={`text-right font-semibold tabular-nums ${active.over ? "text-danger" : "text-accent"}`}>
              {rupiah(Math.abs(active.budget - active.total))}
            </dd>
          </dl>
        </div>
      )}
      <p className="mt-2 text-xs text-muted">Ketuk batang untuk melihat rincian periode.</p>
    </figure>
  );
}
