"use client";
import { useState } from "react";
import { createCycleAction } from "./actions";
import { nextPayday } from "@/domain/cycle-dates";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { CycleConfirmation } from "./cycle-confirmation";
import { createCycleSchema } from "./schema";

const validateCycle = (data: FormData) => createCycleSchema.safeParse(Object.fromEntries(data)).success;
export function CycleForm({
  today,
  payday,
  requestKey,
  templateCount,
}: {
  today: string;
  payday: number;
  requestKey: string;
  templateCount: number;
}) {
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(nextPayday(today, payday));
  const [confirmed, setConfirmed] = useState(false);
  return (
    <ActionForm
      serverAction={createCycleAction}
      validate={validateCycle}
      className="glass space-y-6 p-6"
    >
      <input type="hidden" name="requestKey" value={requestKey} />
      <MoneyField
        label="Saldo awal untuk periode jatah ini"
        name="depositAmount"
        min={1}
        required
        placeholder="5.000.000"
        hint="Masukkan dana yang benar-benar ingin kamu gunakan. Sisa periode jatah sebelumnya tidak dipindahkan otomatis."
        onValueChange={() => setConfirmed(false)}
      />
      <div className="grid gap-5">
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
            if (value) {
              try {
                setEnd(nextPayday(value, payday));
              } catch {}
            }
          }}
        />
        <Field
          label="Gajian berikutnya"
          type="date"
          name="endsOn"
          required
          value={end}
          onChange={(event) => {
            const value = event.target.value;
            if (value !== end) setConfirmed(false);
            setEnd(value);
          }}
          hint="Pilih tanggal setelah tanggal mulai, maksimal 62 hari. Tanggal ini menjadi awal periode jatah berikutnya."
        />
      </div>
      <div className="rounded-2xl bg-accent/5 p-4 text-sm leading-6 text-muted">
        {templateCount
          ? `${templateCount} pengeluaran rutin aktif akan menjadi target harian untuk periode ini.`
          : "Belum ada pengeluaran rutin. Setelah periode jatah dibuat, tambahkan pengeluaran rutin lalu pilih Terapkan ke periode jatah ini untuk membuat target mulai hari ini."}{" "}
        {templateCount > 0 && "Target yang dibuat tetap mengikuti rencana awal."}
      </div>
      <CycleConfirmation confirmed={confirmed} onChange={setConfirmed} />
      <Feedback />
      <SubmitButton disabled={!confirmed}>Saya setuju, mulai periode jatah</SubmitButton>
    </ActionForm>
  );
}
