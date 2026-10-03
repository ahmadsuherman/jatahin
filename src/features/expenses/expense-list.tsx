"use client";
import { deleteExpenseAction } from "./actions";
import { ExpenseForm, type ExpenseView } from "./expense-form";
import { ActionForm } from "@/components/ui/action-form";
import { Feedback, SubmitButton } from "@/components/ui/form-controls";
import { rupiah } from "@/lib/money";
import { displayDay } from "@/lib/calendar";
function ExpenseRow({
  expense,
  cycleId,
  start,
  end,
  today,
}: {
  expense: ExpenseView;
  cycleId: string;
  start: string;
  end: string;
  today: string;
}) {
  return (
    <details className="border-b border-line/10 py-4 last:border-0">
      <summary className="cursor-pointer list-none">
        <span className="flex items-start justify-between gap-3">
          <span className="min-w-0 flex-1">
            <span className="block break-words text-sm font-medium">
              {expense.name}
            </span>
            <span className="mt-1 block text-xs text-muted">
              {displayDay(expense.spentOn)} · Edit
            </span>
          </span>
          <span className="shrink-0 text-sm font-semibold tabular-nums">
            {rupiah(expense.amount)}
          </span>
        </span>
      </summary>
      <div className="mt-5">
        <ExpenseForm
          key={expense.version}
          expense={expense}
          cycleId={cycleId}
          start={start}
          end={end}
          today={today}
          requestKey={expense.requestKey}
        />
        <ActionForm
          serverAction={deleteExpenseAction}
          className="mt-4 border-t border-line/10 pt-4"
        >
          <input type="hidden" name="id" value={expense.id} />
          <input type="hidden" name="version" value={expense.version} />
          <SubmitButton secondary>Hapus pengeluaran</SubmitButton>
          <Feedback />
        </ActionForm>
      </div>
    </details>
  );
}
export function ExpenseList({
  expenses,
  ...props
}: {
  expenses: ExpenseView[];
  cycleId: string;
  start: string;
  end: string;
  today: string;
}) {
  return (
    <div>
      {expenses.map((expense) => (
        <ExpenseRow key={expense.id} expense={expense} {...props} />
      ))}
    </div>
  );
}
