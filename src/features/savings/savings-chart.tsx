"use client";

import { useId, useState, type PointerEvent } from "react";
import { displayDay } from "@/lib/calendar";
import { shortRupiah } from "@/lib/money";
import { niceScale } from "@/domain/report-charts";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { useAmountVisibility } from "@/features/budget/amount-visibility";
import type { savingsHistory } from "@/domain/savings";

const W = 340, H = 180, LEFT = 40, BOTTOM = 22, TOP = 8, RIGHT = 8;
const dayLabel = (day: string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", day: "numeric", month: "short" }).format(new Date(`${day}T00:00:00Z`));

export function SavingsChart({ points, target }: { points: ReturnType<typeof savingsHistory>; target: number }) {
  const title = useId();
  const { hidden } = useAmountVisibility();
  const [focus, setFocus] = useState<number | null>(null);
  const scale = niceScale(Math.max(target, ...points.map((point) => point.saved ?? 0)));
  const plot = H - BOTTOM - TOP;
  const step = points.length > 1 ? (W - LEFT - RIGHT) / (points.length - 1) : 0;
  const x = (index: number) => LEFT + index * step;
  const y = (value: number) => TOP + plot - (value / scale.max) * plot;
  const saved = points.flatMap((point, index) => (point.saved === null ? [] : [[x(index), y(point.saved)] as const]));
  const line = saved.map(([px, py], index) => `${index ? "L" : "M"}${px} ${py}`).join("");
  const area = saved.length ? `${line}L${saved[saved.length - 1][0]} ${y(0)}L${saved[0][0]} ${y(0)}Z` : "";
  const plan = points.map((point, index) => `${index ? "L" : "M"}${x(index)} ${y(point.plan)}`).join("");
  const shown = Math.min(focus ?? Math.max(0, saved.length - 1), points.length - 1);
  const point = points[shown];

  function inspect(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const position = ((event.clientX - box.left) / box.width) * W;
    setFocus(Math.max(0, Math.min(points.length - 1, Math.round((position - LEFT) / (step || 1)))));
  }

  return (
    <figure aria-labelledby={title} className="glass p-4">
      <figcaption id={title} className="section-title">Perjalanan tabungan</figcaption>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="w-3.5 border-t-2 border-accent" />Terkumpul</span>
        <span className="flex items-center gap-1.5"><span className="w-3.5 border-t-2 border-dashed border-muted" />Rencana</span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-3 block h-auto w-full touch-pan-y"
        role="img"
        aria-label="Grafik dana terkumpul dibanding rencana tabungan."
        onPointerMove={inspect}
        onPointerDown={inspect}
        onPointerLeave={() => setFocus(null)}
      >
        {scale.ticks.map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={W - RIGHT} y1={y(tick)} y2={y(tick)} className="stroke-line/10" strokeWidth="1" />
            <text x={LEFT - 6} y={y(tick) + 3.5} textAnchor="end" className="fill-muted text-[0.625rem] tabular-nums">{hidden ? "••" : shortRupiah(tick)}</text>
          </g>
        ))}
        {area && <path d={area} className="fill-accent/10" />}
        <path d={plan} fill="none" className="stroke-muted" strokeWidth="1.5" strokeDasharray="4 3" />
        {line && <path d={line} fill="none" className="stroke-accent" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
        <line x1={x(shown)} x2={x(shown)} y1={TOP} y2={y(0)} className="stroke-line/25" strokeWidth="1" />
        {point.saved !== null && <circle cx={x(shown)} cy={y(point.saved)} r="4" className="fill-accent stroke-canvas" strokeWidth="2" />}
        <text x={LEFT} y={H - 6} className="fill-muted text-[0.625rem]">{dayLabel(points[0].day)}</text>
        <text x={W - RIGHT} y={H - 6} textAnchor="end" className="fill-muted text-[0.625rem]">{dayLabel(points[points.length - 1].day)}</text>
      </svg>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl border border-line/10 bg-surface/50 p-3 text-xs" aria-live="polite">
        <dt className="col-span-2 font-semibold text-ink">{displayDay(point.day, true)}</dt>
        <dt className="text-muted">Terkumpul</dt>
        <dd className="text-right tabular-nums">{point.saved === null ? "Belum tiba" : <BudgetAmount amount={point.saved} />}</dd>
        <dt className="text-muted">Rencana</dt>
        <dd className="text-right tabular-nums"><BudgetAmount amount={point.plan} /></dd>
      </dl>
    </figure>
  );
}
