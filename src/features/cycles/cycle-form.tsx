"use client";
import { useState } from "react";
import { createCycleAction } from "./actions";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { CycleConfirmation } from "./cycle-confirmation";
import { createCycleSchema } from "./schema";
import { AmountPad } from "@/features/expenses/amount-pad";
import { cycleDayCount } from "@/domain/cycle-dates";
import { cyclePreview } from "@/domain/cycle-preview";
import type { TargetTemplate } from "@/domain/generate-daily-targets";
import { targetDateFromDuration, type SavingGoalInput } from "@/domain/savings";
import { displayRange } from "@/lib/calendar";
import { MAX_RUPIAH } from "@/lib/money-input";
import { CyclePreviewCard } from "./cycle-preview-card";
import Link from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";

const presets = [
  { label: "1 minggu", amount: 1, unit: "minggu" },
  { label: "2 minggu", amount: 2, unit: "minggu" },
  { label: "1 bulan", amount: 1, unit: "bulan" },
] as const;

const validateCycle = (data: FormData) => createCycleSchema.safeParse(Object.fromEntries(data)).success;
export function CycleForm({
  today,
  requestKey,
  templates,
  savingGoals = [],
}: {
  today: string;
  requestKey: string;
  templates: readonly TargetTemplate[];
  savingGoals?: readonly SavingGoalInput[];
}) {
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState("");
  const [deposit, setDeposit] = useState("");
  const templateCount = templates.length;
  const amount = Number(deposit);
  const preview = amount > 0 && amount <= MAX_RUPIAH
    ? cyclePreview({ depositAmount: amount, startsOn: start, endsOn: end, today, templates, savingGoals })
    : null;
  const days = start && end ? cycleDayCount(start, end) : null;
  const daysValid = days !== null && days >= 1 && days <= 62;
  const [confirmed, setConfirmed] = useState(false);
  // Persetujuan berlaku untuk data yang dilihat; setiap perubahan perlu disetujui ulang.
  function changeDeposit(digits: string) {
    if (digits !== deposit) setConfirmed(false);
    setDeposit(digits);
  }
  function changeEnd(value: string) {
    if (value !== end) setConfirmed(false);
    setEnd(value);
  }
  return (
    <ActionForm
      serverAction={createCycleAction}
      validate={validateCycle}
      className="space-y-6"
    >
      <input type="hidden" name="requestKey" value={requestKey} />
      <div data-tour="periode-jatah" className="hero-card">
        <MoneyField display label="Jatah untuk periode ini" name="depositAmount" min={1} required placeholder="0" digits={deposit} onValueChange={changeDeposit} />
        <div className="mt-4"><AmountPad digits={deposit} onChange={changeDeposit} /></div>
        <p className="mt-5 text-xs leading-5 text-hero-muted">
          Uang yang kamu siapkan sejak tanggal mulai. Sisa periode sebelumnya tidak dipindahkan otomatis.
        </p>
      </div>
      <section aria-labelledby="rentang-periode" className="glass space-y-5 p-5" data-tour="periode-tanggal">
        <h2 id="rentang-periode" className="section-title">Rentang waktu</h2>
        <div role="group" aria-label="Pilihan cepat panjang periode" className="grid grid-cols-3 gap-2">
          {presets.map((preset) => {
            const value = start ? targetDateFromDuration(start, preset.amount, preset.unit) : null;
            return (
              <button
                key={preset.label}
                type="button"
                disabled={!value}
                aria-pressed={Boolean(value) && value === end}
                onClick={() => value && changeEnd(value)}
                className="tile choice min-h-12 !rounded-xl px-1 text-xs font-medium"
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <Field
          label="Tanggal mulai"
          type="date"
          name="startsOn"
          required
          max={today}
          value={start}
          onChange={(event) => {
            const value = event.target.value;
            if (value !== start) setConfirmed(false);
            setStart(value);
          }}
        />
        <Field
          label="Tanggal akhir"
          type="date"
          name="endsOn"
          required
          value={end}
          onChange={(event) => changeEnd(event.target.value)}
          hint="Jatah berlaku sampai sehari sebelum tanggal ini. Panjang periode maksimal 62 hari."
        />
        {days !== null && (
          <p aria-live="polite" className={`rounded-2xl px-4 py-3 text-sm leading-6 ${daysValid ? "bg-accent/10" : "bg-danger/10 text-danger"}`}>
            {daysValid
              ? <><span className="font-semibold">{days} hari</span> · {displayRange(start, end)}</>
              : days < 1 ? "Pilih tanggal akhir setelah tanggal mulai." : `Rentangnya ${days} hari. Maksimal 62 hari.`}
          </p>
        )}
      </section>
      <div className="space-y-4" data-tour="periode-ringkasan">
        {preview && <CyclePreviewCard preview={preview} deposit={amount} />}
        {templateCount > 0 && (
          <section
            role="note"
            aria-labelledby="routine-warning-title"
            className="rounded-panel border-2 border-amber/50 bg-amber/10 p-5"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber/20 text-amber">
                <Icon name="alert" className="h-5 w-5" />
              </span>
              <h2 id="routine-warning-title" className="text-sm font-semibold leading-5">
                Perhatian: {templateCount} pengeluaran rutin langsung jadi target
              </h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-ink/80">
              Semua pengeluaran rutin aktif menjadi target harian sejak tanggal mulai, sesuai hari
              atau tanggalnya, dan langsung mengurangi jatah aman. Mengarsipkan pengeluaran rutin
              nanti tidak menghapus target yang sudah dibuat.
            </p>
            <p className="mt-2 text-sm font-semibold leading-6">
              Arsipkan dulu pengeluaran rutin yang tidak dipakai di periode ini.
            </p>
            <Link
              href="/profil/template"
              className="secondary mt-4 w-full"
            >
              Periksa {templateCount} pengeluaran rutin
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
            {end && end <= today && (
              <p className="mt-4 text-sm leading-6 text-ink/80">Periode ini sudah selesai. Catat pembayaran melalui Riwayat.</p>
            )}
          </section>
        )}
        {(!templateCount || (start && start < today)) && (
          <div className="rounded-2xl bg-accent/5 p-4 text-sm leading-6 text-muted">
            {!templateCount && (
              <p>
                {end && end <= today
                  ? "Belum ada pengeluaran rutin. Siapkan pengeluaran rutin sebelum menyimpan periode yang sudah selesai jika ingin membuat targetnya. Tanpa pengeluaran rutin, periode tetap bisa disimpan untuk mencatat pengeluaran tambahan."
                  : "Belum ada pengeluaran rutin. Setelah periode jatah dibuat, tambahkan pengeluaran rutin lalu pilih Terapkan ke periode jatah ini untuk membuat target sejak tanggal mulai periode."}
              </p>
            )}
            {start && start < today && (
              <p className={!templateCount ? "mt-2" : ""}>Target yang dibuat untuk tanggal sebelumnya tetap belum dicentang. Saldo baru berkurang saat pembayaran dicatat. Catat pembayaran rutin atau pengeluaran tambahan yang sudah terjadi melalui Riwayat agar saldo sesuai.</p>
            )}
          </div>
        )}
      </div>
      <div data-tour="periode-mulai">
        <CycleConfirmation confirmed={confirmed} onChange={setConfirmed} />
      </div>
      <Feedback />
      <div className="grid"><SubmitButton disabled={!confirmed}>Saya setuju, mulai periode jatah</SubmitButton></div>
    </ActionForm>
  );
}
