"use client";
import { saveExpenseAction } from "./actions";
import { ActionForm } from "@/components/ui/action-form";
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
/** Mengubah pengeluaran yang sudah tercatat. Pencatatan baru ada di add-expense.tsx. */
export function ExpenseForm({
  cycleId,
  start,
  end,
  today,
  expense,
}: {
  cycleId: string;
  start: string;
  end: string;
  today: string;
  expense: ExpenseView;
}) {
  return (
    <ActionForm serverAction={saveExpenseAction} validate={validateExpense} className="space-y-5">
      <input type="hidden" name="cycleId" value={cycleId} />
      <input type="hidden" name="requestKey" value={expense.requestKey} />
      <input type="hidden" name="id" value={expense.id} />
      <input type="hidden" name="version" value={expense.version} />
      <Field label="Untuk apa?" name="name" required maxLength={100} placeholder="Nama pengeluaran" defaultValue={expense.name} />
      <MoneyField label="Nominal (Rp)" placeholder="100.000" name="amount" required min={1} defaultValue={expense.amount} />
      <Field
        label="Tanggal pengeluaran"
        type="date"
        name="spentOn"
        required
        min={start}
        max={end < today ? end : today}
        defaultValue={expense.spentOn}
      />
      <label className="block space-y-2">
        <span className="text-sm font-medium">
          Catatan <span className="font-normal text-muted">(opsional)</span>
        </span>
        <textarea className="field min-h-24 resize-y" name="note" maxLength={500} defaultValue={expense.note ?? ""} />
      </label>
      <Feedback />
      <SubmitButton>Simpan perubahan</SubmitButton>
    </ActionForm>
  );
}
