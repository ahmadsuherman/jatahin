"use client";
import { useState } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { useKiki } from "@/components/mascot/kiki-provider";
import { depositAction } from "./actions";
import { depositSchema } from "./schema";

const validateDeposit = (data: FormData) => depositSchema.safeParse(Object.fromEntries(data)).success;

function Fields({ goalId, suggested, today, startsOn, kind, setKind, requestKey }: {
  goalId: string; suggested: number; today: string; startsOn: string; requestKey: string;
  kind: "setor" | "tarik"; setKind: (kind: "setor" | "tarik") => void;
}) {
  return (
    <>
      <input type="hidden" name="goalId" value={goalId} />
      <input type="hidden" name="requestKey" value={requestKey} />
      <input type="hidden" name="kind" value={kind} />
      <div className="flex gap-1 rounded-2xl border border-line/10 bg-surface/40 p-1">
        {(["setor", "tarik"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={kind === value}
            onClick={() => setKind(value)}
            className={`min-h-11 flex-1 rounded-xl text-sm font-medium ${kind === value ? "bg-surface text-ink shadow-glass" : "text-muted"}`}
          >
            {value === "setor" ? "Setor" : "Tarik"}
          </button>
        ))}
      </div>
      <MoneyField label="Nominal (Rp)" name="amount" required min={1} defaultValue={kind === "setor" && suggested > 0 ? suggested : undefined} />
      <Field label="Tanggal" type="date" name="savedOn" required min={startsOn} max={today} defaultValue={today} />
      <Field label="Catatan (opsional)" name="note" maxLength={200} placeholder={kind === "setor" ? "Transfer ke rekening tabungan" : "Dipakai untuk servis motor"} />
      <Feedback />
      <SubmitButton secondary={kind === "tarik"}>{kind === "setor" ? "Catat setoran" : "Catat penarikan"}</SubmitButton>
    </>
  );
}

export function DepositForm(props: { goalId: string; suggested: number; today: string; startsOn: string }) {
  const { feed } = useKiki();
  const [kind, setKind] = useState<"setor" | "tarik">("setor");
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());
  return (
    <ActionForm
      key={kind}
      serverAction={depositAction}
      validate={validateDeposit}
      onSuccess={(form) => {
        if (form.get("kind") === "setor") feed(String(form.get("savedOn")));
        setRequestKey(crypto.randomUUID());
      }}
      className="space-y-4"
    >
      <Fields {...props} kind={kind} setKind={setKind} requestKey={requestKey} />
    </ActionForm>
  );
}
