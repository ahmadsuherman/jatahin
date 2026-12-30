"use client";
import { useId, useState } from "react";
import { calculateDailyAllowance } from "@/domain/daily-allowance";
import { useRollingNumber } from "@/features/home/use-rolling-number";
import { rupiah } from "@/lib/money";

const presets = [
  { label: "Mingguan", deposit: 500_000, days: 7, routine: 40_000 },
  { label: "Uang saku", deposit: 1_500_000, days: 30, routine: 35_000 },
  { label: "Gaji", deposit: 4_500_000, days: 30, routine: 80_000 },
] as const;

function Slider({ label, value, shown, min, max, step, onChange }: {
  label: string; value: number; shown: string; min: number; max: number; step: number; onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <label htmlFor={id} className="text-sm text-muted">{label}</label>
        <output htmlFor={id} className="text-sm font-semibold tabular-nums">{shown}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={shown}
        onChange={(event) => onChange(Number(event.target.value))}
        className="slider" style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} />
    </div>
  );
}

export function JatahCalculator() {
  const [plan, setPlan] = useState<{ deposit: number; days: number; routine: number }>(presets[1]);
  const { perDay, reserved } = calculateDailyAllowance(plan);
  const rolling = useRollingNumber(perDay);
  const change = (part: Partial<typeof plan>) => setPlan({ ...plan, ...part });
  const share = Math.min(100, (reserved / plan.deposit) * 100);
  return (
    <div className="glass overflow-hidden">
      <div className="space-y-5 p-5">
        <div role="group" aria-label="Contoh jatah" className="grid grid-cols-3 gap-2">
          {presets.map((preset) => (
            <button key={preset.label} type="button" onClick={() => setPlan(preset)}
              aria-pressed={plan.deposit === preset.deposit && plan.days === preset.days && plan.routine === preset.routine}
              className="tile choice min-h-11 !rounded-xl px-1 text-xs font-medium">
              {preset.label}
            </button>
          ))}
        </div>
        <Slider label="Jatah" value={plan.deposit} shown={rupiah(plan.deposit)} min={100_000} max={10_000_000} step={50_000} onChange={(deposit) => change({ deposit })} />
        <Slider label="Untuk" value={plan.days} shown={`${plan.days} hari`} min={3} max={31} step={1} onChange={(days) => change({ days })} />
        <Slider label="Rutin per hari" value={plan.routine} shown={rupiah(plan.routine)} min={0} max={300_000} step={5_000} onChange={(routine) => change({ routine })} />
      </div>
      <div className="bg-hero p-5 text-hero-ink">
        <p className="text-sm text-hero-muted">Jatah aman per hari</p>
        <p className={`mt-1 text-[min(2.5rem,10.7vw)] font-semibold leading-tight tracking-[-.05em] tabular-nums ${perDay < 0 ? "text-hero-warn" : ""}`}>{rupiah(rolling)}</p>
        <div aria-hidden="true" className="mt-4 flex h-3 overflow-hidden rounded-full bg-hero-ink/80">
          <span className="bg-hero-warm transition-[width] duration-300" style={{ width: `${share}%` }} />
        </div>
        <p className="mt-3 text-xs leading-5 text-hero-muted" role="status">
          {perDay < 0
            ? "Jatah belum cukup untuk semua pengeluaran rutin."
            : `${rupiah(reserved)} disisihkan untuk rutin.`}
        </p>
      </div>
    </div>
  );
}
