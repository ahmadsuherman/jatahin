"use client";
import { useState } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { displayDay } from "@/lib/calendar";
import { rupiah } from "@/lib/money";
import { perDayFor, savingShare, targetDateFromDuration } from "@/domain/savings";
import { createGoalSchema } from "./schema";
import { createGoalAction } from "./actions";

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
  const durationValid = /^\d{1,3}$/.test(amount) && Number(amount) >= 1;
  const targetOn = mode === "tanggal" ? (date > today ? date : null) : durationValid ? targetDateFromDuration(today, Number(amount), unit) : null;
  const remaining = Number(target || 0) - Number(initial || 0);
  const perDay = targetOn && remaining > 0 ? perDayFor(remaining, today, targetOn) : null;
  const share = perDay ? savingShare(perDay, cycle) : null;
  return (
    <ActionForm serverAction={createGoalAction} validate={validateGoal} className="glass space-y-5 p-6">
      <input type="hidden" name="requestKey" value={requestKey} />
      <input type="hidden" name="mode" value={mode} />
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
        <div className="flex gap-1 rounded-2xl border border-line/10 bg-surface/40 p-1">
          {(["durasi", "tanggal"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              className={`min-h-11 flex-1 rounded-xl text-sm font-medium ${mode === value ? "bg-surface text-ink shadow-glass" : "text-muted"}`}
            >
              {value === "durasi" ? "Durasi" : "Tanggal"}
            </button>
          ))}
        </div>
        {mode === "durasi" ? (
          <div className="flex gap-2">
            <input
              className="field w-24 tabular-nums"
              name="durationAmount"
              inputMode="numeric"
              aria-label="Lama menabung"
              value={amount}
              onChange={(event) => setAmount(event.currentTarget.value.replace(/\D/g, "").slice(0, 3))}
              required
            />
            <select
              className="field flex-1"
              name="durationUnit"
              aria-label="Satuan waktu"
              value={unit}
              onChange={(event) => setUnit(event.currentTarget.value as "minggu" | "bulan")}
            >
              <option value="minggu">minggu</option>
              <option value="bulan">bulan</option>
            </select>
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
        {targetOn && <p className="text-xs text-muted">Target tercapai {displayDay(targetOn, true)}.</p>}
      </fieldset>
      {perDay !== null && (
        <div className={`rounded-2xl p-4 ${share?.heavy ? "bg-amber/10" : "bg-accent/10"}`} aria-live="polite">
          <p className="text-xs text-muted">Jatah nabung</p>
          <p className={`mt-1 text-2xl font-semibold tabular-nums ${share?.heavy ? "text-amber" : "text-accent"}`}>{rupiah(perDay)}/hari</p>
          <p className="mt-1 text-xs leading-5 text-muted">
            ≈ {rupiah(perDay * 7)}/minggu
            {share && ` · ${Math.round(share.share * 100)}% dari jatah harian periode ini`}
          </p>
          {share?.heavy && (
            <p className="mt-2 text-xs leading-5 text-amber">
              Cukup besar dibanding jatah harianmu. Pertimbangkan waktu yang lebih panjang atau target yang lebih kecil, atau tetap lanjut jika sudah siap.
            </p>
          )}
        </div>
      )}
      <Feedback />
      <SubmitButton>Buat target tabungan</SubmitButton>
    </ActionForm>
  );
}
