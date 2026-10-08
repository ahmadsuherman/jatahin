"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { updateTargetAction } from "./actions";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { useAmountVisibility } from "@/features/budget/amount-visibility";
import { Icon } from "@/components/ui/icon";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { useKiki } from "@/components/mascot/kiki-provider";
import { targetSchema } from "./schema";

const validateTarget = (data: FormData) => targetSchema.safeParse(Object.fromEntries(data)).success;
export interface TargetView {
  id: string;
  name: string;
  plannedAmount: number;
  actualAmount: number | null;
  paid: boolean;
  version: number;
  date: string;
}
function TargetToggle({
  target,
  editable,
}: {
  target: TargetView;
  editable: boolean;
}) {
  const { pending } = useActionForm();
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="submit"
      role="checkbox"
      aria-checked={target.paid}
      aria-label={`${target.paid ? "Batalkan pembayaran" : "Tandai dibayar"}: ${target.name}`}
      disabled={pending || !editable}
      whileTap={reduced ? undefined : { scale: 0.9 }}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${target.paid ? "border-accent bg-accent text-canvas" : "border-line/25 bg-surface/60"}`}
    >
      {target.paid && <Icon name="check" className="h-5 w-5" />}
    </motion.button>
  );
}
export function TargetRow({
  target,
  editable,
}: {
  target: TargetView;
  editable: boolean;
}) {
  const { feed } = useKiki();
  const { hidden, toggle } = useAmountVisibility();
  const [payPending, setPayPending] = useState(false);
  return (
    <div className="border-b border-line/10 py-4 last:border-0">
      <ActionForm
        serverAction={updateTargetAction}
        onPendingChange={setPayPending}
        onSuccess={(form) => {
          if (form.get("operation") === "pay") feed(target.date);
        }}
      >
        <input type="hidden" name="id" value={target.id} />
        <input type="hidden" name="version" value={target.version} />
        <input
          type="hidden"
          name="actualAmount"
          value={target.actualAmount ?? target.plannedAmount}
        />
        <input
          type="hidden"
          name="operation"
          value={target.paid ? "unpay" : "pay"}
        />
        <div className="flex items-center gap-3">
          <TargetToggle target={target} editable={editable} />
          <div className="min-w-0 flex-1">
            <p
              className={`truncate text-sm font-medium ${target.paid ? "text-muted" : ""}`}
            >
              {target.name}
            </p>
            <p className="mt-1 text-xs text-muted">
              {target.paid ? "Sudah dibayar" : "Belum dibayar"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold tabular-nums">
              <BudgetAmount amount={target.actualAmount ?? target.plannedAmount} />
            </p>
            {target.paid && target.actualAmount !== target.plannedAmount && (
              <p className="mt-1 text-[11px] text-muted">
                Target <BudgetAmount amount={target.plannedAmount} />
              </p>
            )}
          </div>
        </div>
        <div className="mt-2 empty:hidden">
          <Feedback />
        </div>
      </ActionForm>
      {target.paid && editable && !payPending && (
        <details className="ml-11 mt-2">
          <summary className="cursor-pointer text-xs text-accent">
            Ubah nominal aktual
          </summary>
          {hidden ? (
            <p className="mt-3 text-xs leading-5 text-muted">
              Tampilkan nominal terlebih dahulu untuk mengubah jumlahnya.
              <button type="button" onClick={toggle} className="mt-2 block min-h-11 text-accent underline underline-offset-4">Tampilkan nominal untuk mengubah</button>
            </p>
          ) : <ActionForm
            serverAction={updateTargetAction}
            validate={validateTarget}
            className="mt-3 space-y-2"
          >
            <input type="hidden" name="id" value={target.id} />
            <input type="hidden" name="version" value={target.version} />
            <input type="hidden" name="operation" value="edit" />
            <div className="flex flex-wrap items-end gap-2">
              <MoneyField
                key={`${target.id}-${target.version}`}
                label="Aktual (Rp)"
                className="min-w-0 flex-1"
                name="actualAmount"
                min={0}
                required
                defaultValue={target.actualAmount ?? 0}
              />
              <SubmitButton secondary>Simpan</SubmitButton>
            </div>
            <Feedback />
          </ActionForm>}
        </details>
      )}
    </div>
  );
}
