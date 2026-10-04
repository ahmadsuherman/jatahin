"use client";
import { useState } from "react";
import { createCycleAction } from "./actions";
import { nextPayday } from "@/domain/cycle-dates";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { CycleConfirmation } from "./cycle-confirmation";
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
      className="glass space-y-6 p-6"
    >
      <input type="hidden" name="requestKey" value={requestKey} />
      <MoneyField
        label="Deposit untuk cycle ini"
        name="depositAmount"
        min={1}
        required
        placeholder="5.000.000"
        hint="Masukkan dana yang benar-benar ingin kamu gunakan. Sisa cycle sebelumnya tidak dipindahkan otomatis."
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
          hint="Tanggal ini menjadi awal cycle berikutnya."
        />
      </div>
      <div className="rounded-2xl bg-accent/5 p-4 text-sm leading-6 text-muted">
        {templateCount
          ? `${templateCount} template aktif akan menjadi target harian untuk periode ini.`
          : "Belum ada rutinitas. Setelah cycle dibuat, tambahkan rutinitas lalu pilih Terapkan ke cycle ini untuk membuat target mulai hari ini."}{" "}
        {templateCount > 0 && "Target yang dibuat tetap mengikuti rencana awal."}
      </div>
      <CycleConfirmation confirmed={confirmed} onChange={setConfirmed} />
      <Feedback />
      <SubmitButton disabled={!confirmed}>Saya setuju, mulai cycle</SubmitButton>
    </ActionForm>
  );
}
