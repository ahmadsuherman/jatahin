"use client";
import { useState } from "react";
import { createCycleAction } from "./actions";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { CycleConfirmation } from "./cycle-confirmation";
import { createCycleSchema } from "./schema";
import { reservedForCycle, type SavingGoalInput } from "@/domain/savings";
import { rupiah } from "@/lib/money";

const validateCycle = (data: FormData) => createCycleSchema.safeParse(Object.fromEntries(data)).success;
export function CycleForm({
  today,
  requestKey,
  templateCount,
  savingGoals = [],
}: {
  today: string;
  requestKey: string;
  templateCount: number;
  savingGoals?: readonly SavingGoalInput[];
}) {
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState("");
  const [deposit, setDeposit] = useState("");
  // Jatah nabung yang akan disisihkan dari periode ini untuk target aktif.
  const savingsReserved = start && end > start
    ? savingGoals.reduce((total, goal) => total + reservedForCycle(goal, { startsOn: start, endsOn: end }, today), 0)
    : 0;
  const [confirmed, setConfirmed] = useState(false);
  return (
    <ActionForm
      serverAction={createCycleAction}
      validate={validateCycle}
      className="glass space-y-6 p-6"
    >
      <input type="hidden" name="requestKey" value={requestKey} />
      <div data-tour="periode-jatah">
      <MoneyField
        label="Jatah untuk periode ini"
        name="depositAmount"
        min={1}
        required
        placeholder="5.000.000"
        hint="Masukkan uang yang kamu siapkan sejak tanggal mulai. Catat pembayaran rutin atau pengeluaran tambahan sebelumnya lewat Riwayat agar saldo sesuai. Sisa periode sebelumnya tidak dipindahkan otomatis."
        onValueChange={(digits) => {
          setConfirmed(false);
          setDeposit(digits);
        }}
      />
      </div>
      <div className="grid gap-5" data-tour="periode-tanggal">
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
          onChange={(event) => {
            const value = event.target.value;
            if (value !== end) setConfirmed(false);
            setEnd(value);
          }}
          hint="Jatah berlaku sampai sehari sebelum tanggal ini. Pilih tanggal setelah tanggal mulai, dengan panjang periode maksimal 62 hari."
        />
      </div>
      <div className="rounded-2xl bg-accent/5 p-4 text-sm leading-6 text-muted" data-tour="periode-ringkasan">
        {templateCount
          ? `${templateCount} pengeluaran rutin aktif akan menjadi target harian sejak tanggal mulai periode, sesuai pilihan hari.`
          : end && end <= today
          ? "Belum ada pengeluaran rutin. Siapkan pengeluaran rutin sebelum menyimpan periode yang sudah selesai jika ingin membuat targetnya. Tanpa pengeluaran rutin, periode tetap bisa disimpan untuk mencatat pengeluaran tambahan."
          : "Belum ada pengeluaran rutin. Setelah periode jatah dibuat, tambahkan pengeluaran rutin lalu pilih Terapkan ke periode jatah ini untuk membuat target sejak tanggal mulai periode."}
        {templateCount > 0 && end && end <= today && (
          <p className="mt-2">Periode ini sudah selesai. Catat pembayaran melalui Riwayat.</p>
        )}
        {savingsReserved > 0 && (
          <p className={`mt-2 ${deposit && Number(deposit) < savingsReserved ? "text-amber" : ""}`}>
            Jatah nabung periode ini sekitar {rupiah(savingsReserved)} untuk {savingGoals.length} target tabungan aktif.
            {deposit && Number(deposit) < savingsReserved
              ? " Jatah periode ini lebih kecil dari kebutuhan tabungan; jatah aman harian bisa minus."
              : " Bagian ini disisihkan dari jatah aman harian."}
          </p>
        )}
        {start && start < today && (
          <p className="mt-2">Target yang dibuat untuk tanggal sebelumnya tetap belum dicentang. Saldo baru berkurang saat pembayaran dicatat. Isi pembayaran yang sudah terjadi melalui Riwayat.</p>
        )}
      </div>
      <div data-tour="periode-mulai">
        <CycleConfirmation confirmed={confirmed} onChange={setConfirmed} />
      </div>
      <Feedback />
      <SubmitButton disabled={!confirmed}>Saya setuju, mulai periode jatah</SubmitButton>
    </ActionForm>
  );
}
