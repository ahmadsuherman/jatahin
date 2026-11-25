"use client";

import { useId } from "react";
import { shortRupiah } from "@/lib/money";
import { niceScale } from "@/domain/report-charts";
import type { savingsHistory } from "@/domain/savings";

const W = 340, H = 180, LEFT = 40, BOTTOM = 22, TOP = 8, RIGHT = 8;
const dayLabel = (day: string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", day: "numeric", month: "short" }).format(new Date(`${day}T00:00:00Z`));

export function SavingsChart({ points, target }: { points: ReturnType<typeof savingsHistory>; target: number }) {
  const title = useId();
  const scale = niceScale(Math.max(target, ...points.map((point) => point.saved ?? 0)));
  const plot = H - BOTTOM - TOP;
  const step = points.length > 1 ? (W - LEFT - RIGHT) / (points.length - 1) : 0;
  const x = (index: number) => LEFT + index * step;
  const y = (value: number) => TOP + plot - (value / scale.max) * plot;
  const saved = points.flatMap((point, index) => (point.saved === null ? [] : [[x(index), y(point.saved)] as const]));
  const line = saved.map(([px, py], index) => `${index ? "L" : "M"}${px} ${py}`).join("");
  const plan = points.map((point, index) => `${index ? "L" : "M"}${x(index)} ${y(point.plan)}`).join("");
  const last = saved[saved.length - 1];
  return (
    <figure aria-labelledby={title} className="rounded-2xl border border-line/10 bg-surface/30 p-4">
      <figcaption id={title} className="text-sm font-semibold">Perjalanan tabungan</figcaption>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="w-3.5 border-t-2 border-accent" />Terkumpul</span>
        <span className="flex items-center gap-1.5"><span className="w-3.5 border-t-2 border-dashed border-muted" />Rencana</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 block h-auto w-full" role="img" aria-label="Grafik dana terkumpul dibanding rencana tabungan.">
        {scale.ticks.map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={W - RIGHT} y1={y(tick)} y2={y(tick)} className="stroke-line/10" strokeWidth="1" />
            <text x={LEFT - 6} y={y(tick) + 3.5} textAnchor="end" className="fill-muted text-[10px] tabular-nums">{shortRupiah(tick)}</text>
          </g>
        ))}
        <path d={plan} fill="none" className="stroke-muted" strokeWidth="1.5" strokeDasharray="4 3" />
        {line && <path d={line} fill="none" className="stroke-accent" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
        {last && <circle cx={last[0]} cy={last[1]} r="4" className="fill-accent stroke-canvas" strokeWidth="2" />}
        <text x={LEFT} y={H - 6} className="fill-muted text-[10px]">{dayLabel(points[0].day)}</text>
        <text x={W - RIGHT} y={H - 6} textAnchor="end" className="fill-muted text-[10px]">{dayLabel(points[points.length - 1].day)}</text>
      </svg>
    </figure>
  );
}
