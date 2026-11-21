"use client";

import { useId, useState, type PointerEvent } from "react";
import { displayDay } from "@/lib/calendar";
import { rupiah, shortRupiah } from "@/lib/money";
import type { dailyPace } from "@/domain/report-charts";

const W = 340, H = 190, LEFT = 40, BOTTOM = 22, TOP = 8, RIGHT = 8;
const dayLabel = (day: string) => String(Number(day.slice(8)));

export function PaceChart({ data }: { data: ReturnType<typeof dailyPace> }) {
  const { days, scale, latest, ahead } = data;
  const title = useId();
  const [focus, setFocus] = useState<number | null>(null);
  const plot = H - BOTTOM - TOP;
  const step = days.length > 1 ? (W - LEFT - RIGHT) / (days.length - 1) : 0;
  const x = (index: number) => LEFT + index * step;
  const y = (value: number) => TOP + plot - (value / scale.max) * plot;
  const spent = days.flatMap((day, index) => (day.spent === null ? [] : [[x(index), y(day.spent)] as const]));
  const line = spent.map(([px, py], index) => `${index ? "L" : "M"}${px} ${py}`).join("");
  const area = spent.length ? `${line}L${spent[spent.length - 1][0]} ${y(0)}L${spent[0][0]} ${y(0)}Z` : "";
  const ideal = days.map((day, index) => `${index ? "L" : "M"}${x(index)} ${y(day.ideal)}`).join("");
  const shown = focus ?? (latest ? days.indexOf(latest) : null);
  const point = shown === null ? null : days[shown];
  const labels = [0, Math.floor((days.length - 1) / 2), days.length - 1];

  function inspect(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const position = ((event.clientX - box.left) / box.width) * W;
    const index = Math.round((position - LEFT) / (step || 1));
    setFocus(Math.max(0, Math.min(days.length - 1, index)));
  }

  return (
    <figure aria-labelledby={title} className="rounded-2xl border border-line/10 bg-surface/30 p-4">
      <figcaption id={title} className="text-sm font-semibold">Laju pengeluaran periode ini</figcaption>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="w-3.5 border-t-2 border-accent" />Terpakai (kumulatif)</span>
        <span className="flex items-center gap-1.5"><span className="w-3.5 border-t-2 border-dashed border-muted" />Laju ideal</span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-3 block h-auto w-full touch-pan-y"
        role="img"
        aria-label={
          latest && latest.spent !== null
            ? `Sampai ${displayDay(latest.day)} terpakai ${rupiah(latest.spent)}, laju ideal ${rupiah(latest.ideal)}.`
            : "Belum ada pengeluaran dalam periode ini."
        }
        onPointerMove={inspect}
        onPointerDown={inspect}
        onPointerLeave={() => setFocus(null)}
      >
        {scale.ticks.map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={W - RIGHT} y1={y(tick)} y2={y(tick)} className="stroke-line/10" strokeWidth="1" />
            <text x={LEFT - 6} y={y(tick) + 3.5} textAnchor="end" className="fill-muted text-[10px] tabular-nums">
              {shortRupiah(tick)}
            </text>
          </g>
        ))}
        <path d={ideal} fill="none" className="stroke-muted" strokeWidth="1.5" strokeDasharray="4 3" />
        {area && <path d={area} className="fill-accent/10" />}
        {line && <path d={line} fill="none" className="stroke-accent" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
        {point && shown !== null && (
          <g>
            <line x1={x(shown)} x2={x(shown)} y1={TOP} y2={y(0)} className="stroke-line/25" strokeWidth="1" />
            {point.spent !== null && (
              <circle cx={x(shown)} cy={y(point.spent)} r="4" className="fill-accent stroke-canvas" strokeWidth="2" />
            )}
          </g>
        )}
        {labels.map((index) => (
          <text key={index} x={x(index)} y={H - 6} textAnchor={index === 0 ? "start" : index === days.length - 1 ? "end" : "middle"} className="fill-muted text-[10px]">
            {dayLabel(days[index].day)}
          </text>
        ))}
      </svg>
      {point && (
        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl border border-line/10 bg-surface/50 p-3 text-xs" aria-live="polite">
          <dt className="col-span-2 font-semibold text-ink">{displayDay(point.day, true)}</dt>
          <dt className="text-muted">Terpakai</dt>
          <dd className="text-right tabular-nums">{point.spent === null ? "Belum tiba" : rupiah(point.spent)}</dd>
          <dt className="text-muted">Laju ideal</dt>
          <dd className="text-right tabular-nums">{rupiah(point.ideal)}</dd>
        </dl>
      )}
      {latest && (
        <p className={`mt-2 text-xs leading-5 ${ahead ? "text-danger" : "text-muted"}`}>
          {ahead
            ? "Pengeluaran berjalan lebih cepat dari jatah. Sisa hari perlu lebih hemat."
            : "Pengeluaran masih di bawah laju ideal. Pertahankan!"}
        </p>
      )}
    </figure>
  );
}
