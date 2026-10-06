"use client";
import { useState } from "react";
import { saveExpenseAction } from "./actions";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { expenseSchema } from "./schema";

const validateExpense = (data: FormData) => expenseSchema.safeParse(Object.fromEntries(data)).success;
export interface ExpenseView {
  id: string;
  name: string;
  amount: number;
  note: string | null;
  version: number;
  spentOn: string;
  requestKey: string;
}
interface ExpenseProps {
  cycleId: string;
  start: string;
  end: string;
  today: string;
  requestKey: string;
  expense?: ExpenseView;
}
function ExpenseFields({
  cycleId,
  start,
  end,
  today,
  requestKey,
  expense,
  onReset,
}: ExpenseProps & { onReset: () => void }) {
  const { result } = useActionForm();
  return (
    <>
      <input type="hidden" name="cycleId" value={cycleId} />
      <input type="hidden" name="requestKey" value={requestKey} />
      {expense && (
        <>
          <input type="hidden" name="id" value={expense.id} />
          <input type="hidden" name="version" value={expense.version} />
        </>
      )}
      <Field
        label="Untuk apa?"
        name="name"
        required
        maxLength={100}
        placeholder="Nama pengeluaran"
        defaultValue={expense?.name}
      />
      <div className="grid gap-5">
        <MoneyField
          label="Nominal (Rp)"
          placeholder="100.000"
          name="amount"
          required
          min={1}
          defaultValue={expense?.amount}
        />
        <Field
          label="Tanggal pengeluaran"
          type="date"
          name="spentOn"
          required
          min={start}
          max={end < today ? end : today}
          defaultValue={expense?.spentOn ?? today}
        />
      </div>
      <label className="block space-y-2">
        <span className="text-sm font-medium">
          Catatan <span className="font-normal text-muted">(opsional)</span>
        </span>
        <textarea
          className="field min-h-24 resize-y"
          name="note"
          maxLength={500}
          defaultValue={expense?.note ?? ""}
        />
      </label>
      <Feedback />
      {result.status === "success" && !expense ? (
        <button type="button" className="primary" onClick={onReset}>
          Catat pengeluaran lain
        </button>
      ) : (
        <SubmitButton>
          {expense ? "Simpan perubahan" : "Simpan pengeluaran"}
        </SubmitButton>
      )}
    </>
  );
}
export function ExpenseForm(props: ExpenseProps) {
  const [generation, setGeneration] = useState({
    index: 0,
    requestKey: props.requestKey,
  });
  return (
    <ActionForm
      key={generation.index}
      serverAction={saveExpenseAction}
      validate={validateExpense}
      className="space-y-5"
    >
      <ExpenseFields
        {...props}
        requestKey={generation.requestKey}
        onReset={() =>
          setGeneration({
            index: generation.index + 1,
            requestKey: crypto.randomUUID(),
          })
        }
      />
    </ActionForm>
  );
}
