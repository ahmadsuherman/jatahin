"use client";
import { useState } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { useKiki } from "@/components/mascot/kiki-provider";
import { MAX_RUPIAH } from "@/lib/money-input";
import { depositAction } from "./actions";
import { depositSchema } from "./schema";

const validateDeposit = (data: FormData) => depositSchema.safeParse(Object.fromEntries(data)).success;
const steps = [10_000, 50_000, 100_000];

export function DepositForm({ goalId, suggested, today, startsOn }: { goalId: string; suggested: number; today: string; startsOn: string }) {
  const { feed } = useKiki();
  const [kind, setKind] = useState<"setor" | "tarik">("setor");
  const [digits, setDigits] = useState("");
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());
  const add = (amount: number) => setDigits((value) => String(Math.min(MAX_RUPIAH, Number(value || 0) + amount)));
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2.5">
        {(["setor", "tarik"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={kind === value}
            onClick={() => { setKind(value); setDigits(""); }}
            className="tile choice min-h-12 text-sm font-medium"
          >
            {value === "setor" ? "Setor" : "Tarik"}
          </button>
        ))}
      </div>
      <ActionForm
        key={kind}
        serverAction={depositAction}
        validate={validateDeposit}
        onSuccess={(form) => {
          if (form.get("kind") === "setor") feed(String(form.get("savedOn")));
          setDigits("");
          setRequestKey(crypto.randomUUID());
        }}
        className="space-y-5"
      >
        <input type="hidden" name="goalId" value={goalId} />
        <input type="hidden" name="requestKey" value={requestKey} />
        <input type="hidden" name="kind" value={kind} />
        <div className="space-y-3">
          <MoneyField label="Nominal (Rp)" name="amount" required min={1} placeholder="0" digits={digits} onValueChange={setDigits} />
          <div className="grid grid-cols-3 gap-2">
            {kind === "setor" && suggested > 0 && (
              <button type="button" onClick={() => setDigits(String(suggested))} className="secondary col-span-3 !min-h-10 !rounded-xl text-xs">
                Pakai jatah hari ini
              </button>
            )}
            {steps.map((step) => (
              <button key={step} type="button" onClick={() => add(step)} aria-label={`Tambah ${step / 1000} ribu`} className="secondary !min-h-10 !rounded-xl !px-1 text-xs tabular-nums">
                +{step / 1000}rb
              </button>
            ))}
          </div>
        </div>
        <Field label="Tanggal" type="date" name="savedOn" required min={startsOn} max={today} defaultValue={today} />
        <Field label="Catatan (opsional)" name="note" maxLength={200} placeholder={kind === "setor" ? "Transfer ke rekening tabungan" : "Dipakai untuk servis motor"} />
        <Feedback />
        <div className="grid">
          <SubmitButton secondary={kind === "tarik"}>{kind === "setor" ? "Catat setoran" : "Catat penarikan"}</SubmitButton>
        </div>
      </ActionForm>
    </div>
  );
}
