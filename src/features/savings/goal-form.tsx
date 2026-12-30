"use client";
import { useState } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { Icon } from "@/components/ui/icon";
import { MoneyField } from "@/components/ui/money-field";
import { displayDay } from "@/lib/calendar";
import { rupiah } from "@/lib/money";
import { perDayFor, savingShare, targetDateFromDuration } from "@/domain/savings";
import { createGoalSchema } from "./schema";
import { createGoalAction } from "./actions";

const presets = [
  { label: "1 bulan", amount: "1", unit: "bulan" },
  { label: "3 bulan", amount: "3", unit: "bulan" },
  { label: "6 bulan", amount: "6", unit: "bulan" },
  { label: "1 tahun", amount: "12", unit: "bulan" },
] as const;
const MAX_DURATION = { minggu: 520, bulan: 120 } as const;

const validateGoal = (data: FormData) => createGoalSchema.safeParse(Object.fromEntries(data)).success;

export function GoalForm({
  today,
  tomorrow,
  requestKey,
  cycle,
}: {
  today: string;
  tomorrow: string;
  requestKey: string;
  cycle: { startsOn: string; endsOn: string; depositAmount: number } | null;
}) {
  const [target, setTarget] = useState("");
  const [initial, setInitial] = useState("");
  const [mode, setMode] = useState<"durasi" | "tanggal">("durasi");
  const [amount, setAmount] = useState("3");
  const [unit, setUnit] = useState<"minggu" | "bulan">("bulan");
  const [date, setDate] = useState("");
  const durationValid = /^\d{1,3}$/.test(amount) && Number(amount) >= 1 && Number(amount) <= MAX_DURATION[unit];
  const setDuration = (value: number, of = unit) => setAmount(String(Math.min(MAX_DURATION[of], Math.max(1, value))));
  const targetOn = mode === "tanggal" ? (date > today ? date : null) : durationValid ? targetDateFromDuration(today, Number(amount), unit) : null;
  const remaining = Number(target || 0) - Number(initial || 0);
  const perDay = targetOn && remaining > 0 ? perDayFor(remaining, today, targetOn) : null;
  const share = perDay ? savingShare(perDay, cycle) : null;
  return (
    <ActionForm serverAction={createGoalAction} validate={validateGoal} className="space-y-6">
      <input type="hidden" name="requestKey" value={requestKey} />
      <input type="hidden" name="mode" value={mode} />
      <div className="glass space-y-5 p-5">
        <Field label="Mau nabung untuk apa?" name="name" required maxLength={100} placeholder="Laptop kerja" />
        <MoneyField label="Harga target (Rp)" name="targetAmount" required min={1} placeholder="8.000.000" onValueChange={setTarget} />
        <MoneyField
          label="Sudah terkumpul (opsional)"
          name="initialAmount"
          min={0}
          placeholder="0"
          hint="Isi jika kamu sudah punya sebagian dananya."
          onValueChange={setInitial}
        />
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Ingin tercapai dalam</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {(["durasi", "tanggal"] as const).map((value) => (
              <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)} className="tile choice min-h-12 text-sm font-medium">
                {value === "durasi" ? "Durasi" : "Tanggal"}
              </button>
            ))}
          </div>
          {mode === "durasi" ? (
            <div className="space-y-4 pt-2">
              <input type="hidden" name="durationUnit" value={unit} />
              <div className="grid grid-cols-4 gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={amount === preset.amount && unit === preset.unit}
                    onClick={() => { setAmount(preset.amount); setUnit(preset.unit); }}
                    className="tile choice min-h-11 !rounded-xl text-xs font-medium"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Kurangi lama menabung" disabled={Number(amount) <= 1} onClick={() => setDuration(Number(amount) - 1)} className="secondary h-12 w-12 shrink-0 !p-0">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="h-5 w-5"><path d="M5 12h14" /></svg>
                </button>
                <input
                  className="field min-w-0 flex-1 !px-2 text-center font-semibold tabular-nums"
                  name="durationAmount"
                  inputMode="numeric"
                  aria-label="Lama menabung"
                  value={amount}
                  onChange={(event) => setAmount(event.currentTarget.value.replace(/\D/g, "").slice(0, 3))}
                  required
                />
                <button type="button" aria-label="Tambah lama menabung" disabled={Number(amount) >= MAX_DURATION[unit]} onClick={() => setDuration(Number(amount) + 1)} className="secondary h-12 w-12 shrink-0 !p-0">
                  <Icon name="plus" className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {(["minggu", "bulan"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={unit === value}
                    onClick={() => { setUnit(value); if (amount) setDuration(Number(amount), value); }}
                    className="tile choice min-h-11 text-sm font-medium"
                  >
                    {value === "minggu" ? "Minggu" : "Bulan"}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <Field
              label="Tanggal target"
              type="date"
              name="targetOn"
              min={tomorrow}
              required
              value={date}
              onChange={(event) => setDate(event.currentTarget.value)}
            />
          )}
          {targetOn && <p className="pt-1 text-xs text-muted">Target tercapai {displayDay(targetOn, true)}.</p>}
        </fieldset>
      </div>
      {perDay !== null && (
        <div className="hero-card" aria-live="polite">
          <p className="text-sm font-medium text-hero-muted">Jatah nabung</p>
          <p className="mt-1 break-words text-[min(1.875rem,9.4vw)] font-semibold leading-tight tracking-[-.05em] tabular-nums min-[360px]:text-4xl">
            {rupiah(perDay)}<span className="text-base font-medium tracking-normal text-hero-muted">/hari</span>
          </p>
          <p className="mt-1 text-xs leading-5 text-hero-muted">Sekitar {rupiah(perDay * 7)}/minggu.</p>
          {share && (
            <>
              <span aria-hidden="true" className="mt-4 block h-2.5 rounded-[4px] bg-hero-ink/15">
                <span className={`block h-full rounded-[4px] ${share.heavy ? "bg-hero-warn" : "bg-hero-warm"}`} style={{ width: `${Math.min(100, share.share * 100)}%` }} />
              </span>
              <p className="mt-2 text-xs leading-5 text-hero-muted">{Math.round(share.share * 100)}% dari jatah harian periode ini.</p>
            </>
          )}
          {share?.heavy && (
            <p className="mt-2 text-xs leading-5 text-hero-warn">
              Cukup besar dibanding jatah harianmu. Pertimbangkan waktu yang lebih panjang atau target yang lebih kecil, atau tetap lanjut jika sudah siap.
            </p>
          )}
        </div>
      )}
      <Feedback />
      <div className="grid"><SubmitButton>Buat target tabungan</SubmitButton></div>
    </ActionForm>
  );
}
