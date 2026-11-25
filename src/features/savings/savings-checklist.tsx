"use client";
import { useState } from "react";
import Link from "@/components/ui/app-link";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { useAmountVisibility } from "@/features/budget/amount-visibility";
import { Icon } from "@/components/ui/icon";
import { useKiki } from "@/components/mascot/kiki-provider";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { deleteDepositAction, depositAction, updateDepositAction } from "./actions";
import { updateDepositSchema } from "./schema";

const validateEdit = (data: FormData) => updateDepositSchema.safeParse(Object.fromEntries(data)).success;

export interface SavingsChecklistItem {
  id: string;
  name: string;
  dueToday: number;
  savedToday: number;
  doneToday: boolean;
  // Setoran hari ini yang terakhir, untuk membatalkan centang.
  lastDepositId: string | null;
  lastDepositAmount: number;
}

function Toggle({ done, name }: { done: boolean; name: string }) {
  const { pending } = useActionForm();
  return (
    <button
      type="submit"
      role="checkbox"
      aria-checked={done}
      aria-label={`${done ? "Batalkan setoran" : "Tandai sudah ditabung"}: ${name}`}
      disabled={pending}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${done ? "border-accent bg-accent text-canvas" : "border-line/25 bg-surface/60"}`}
    >
      {done && <Icon name="check" className="h-5 w-5" />}
    </button>
  );
}

function SavingsRow({ item, today }: { item: SavingsChecklistItem; today: string }) {
  const { feed } = useKiki();
  const { hidden, toggle } = useAmountVisibility();
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());
  const [pending, setPending] = useState(false);
  const undo = item.doneToday && item.lastDepositId;
  return (
    <div className="border-b border-line/10 py-4 last:border-0">
      <ActionForm
        serverAction={undo ? deleteDepositAction : depositAction}
        onPendingChange={setPending}
        onSuccess={() => {
          if (!undo) feed(today);
          setRequestKey(crypto.randomUUID());
        }}
      >
        {undo ? (
          <input type="hidden" name="id" value={item.lastDepositId!} />
        ) : (
          <>
            <input type="hidden" name="goalId" value={item.id} />
            <input type="hidden" name="requestKey" value={requestKey} />
            <input type="hidden" name="kind" value="setor" />
            <input type="hidden" name="amount" value={item.dueToday} />
            <input type="hidden" name="savedOn" value={today} />
          </>
        )}
        <div className="flex items-center gap-3">
          <Toggle done={item.doneToday} name={item.name} />
          <Link href={`/tabungan/${item.id}`} className="min-w-0 flex-1">
            <span className={`block truncate text-sm font-medium ${item.doneToday ? "text-muted" : ""}`}>{item.name}</span>
            <span className="mt-1 block text-xs text-muted">{item.doneToday ? "Sudah ditabung" : "Belum ditabung"}</span>
          </Link>
          <div className="text-right">
            <p className="text-sm font-semibold tabular-nums">
              <BudgetAmount amount={item.doneToday ? item.savedToday : item.dueToday} />
            </p>
            {item.doneToday && item.savedToday !== item.dueToday && item.dueToday > 0 && (
              <p className="mt-1 text-[11px] text-muted">
                Jatah <BudgetAmount amount={item.dueToday} />
              </p>
            )}
          </div>
        </div>
        <div className="mt-2 empty:hidden"><Feedback /></div>
      </ActionForm>
      {item.doneToday && item.lastDepositId && !pending && (
        <details className="ml-11 mt-2">
          <summary className="cursor-pointer text-xs text-accent">Ubah nominal aktual</summary>
          {hidden ? (
            <p className="mt-3 text-xs leading-5 text-muted">
              Tampilkan nominal terlebih dahulu untuk mengubah jumlahnya.
              <button type="button" onClick={toggle} className="mt-2 block min-h-11 text-accent underline underline-offset-4">
                Tampilkan nominal untuk mengubah
              </button>
            </p>
          ) : (
            <ActionForm serverAction={updateDepositAction} validate={validateEdit} className="mt-3 space-y-2">
              <input type="hidden" name="id" value={item.lastDepositId} />
              <input type="hidden" name="previousAmount" value={item.lastDepositAmount} />
              <div className="flex flex-wrap items-end gap-2">
                <MoneyField
                  key={`${item.lastDepositId}-${item.lastDepositAmount}`}
                  label="Aktual (Rp)"
                  className="min-w-0 flex-1"
                  name="amount"
                  min={1}
                  required
                  defaultValue={item.lastDepositAmount}
                />
                <SubmitButton secondary>Simpan</SubmitButton>
              </div>
              <Feedback />
            </ActionForm>
          )}
        </details>
      )}
    </div>
  );
}

export function SavingsChecklist({ items, today }: { items: SavingsChecklistItem[]; today: string }) {
  return (
    <section aria-labelledby="savings-today">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="savings-today" className="section-title">Nabung hari ini</h2>
        <Link href="/tabungan" className="flex items-center gap-1 text-xs font-medium text-accent">
          {items.filter((item) => item.doneToday).length}/{items.length} ditabung
          <Icon name="chevron" className="h-4 w-4" />
        </Link>
      </div>
      <div className="rounded-2xl border border-line/10 bg-surface/30 px-4">
        {items.map((item) => <SavingsRow key={item.id} item={item} today={today} />)}
      </div>
      <p className="mt-2 text-xs leading-5 text-muted">Centang setelah uangnya kamu pindahkan ke tabungan.</p>
    </section>
  );
}
