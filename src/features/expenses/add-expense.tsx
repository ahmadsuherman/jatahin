"use client";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/ui/app-link";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { Icon } from "@/components/ui/icon";
import { MoneyField } from "@/components/ui/money-field";
import { safePerDayAfter, type ExpenseSuggestion } from "@/domain/expense-draft";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { useRollingNumber } from "@/features/home/use-rolling-number";
import { DAY_MS, dayKey, displayDay, parseDay } from "@/lib/calendar";
import { rupiah } from "@/lib/money";
import { saveExpenseAction } from "./actions";
import { AmountPad } from "./amount-pad";
import { ExpenseQuickInput } from "./quick-input";
import { expenseSchema } from "./schema";

const validateExpense = (data: FormData) => expenseSchema.safeParse(Object.fromEntries(data)).success;

interface AddExpenseProps {
  cycleId: string;
  start: string;
  /** Hari terakhir yang boleh dicatat. */
  lastDay: string;
  today: string;
  requestKey: string;
  receiptEnabled: boolean;
  available: number;
  remainingDays: number;
  suggestions: ExpenseSuggestion[];
}
interface Saved {
  name: string;
  amount: number;
  spentOn: string;
}

function Impact({ available, remainingDays, amount }: { available: number; remainingDays: number; amount: number }) {
  const after = safePerDayAfter(available, remainingDays, amount) ?? 0;
  const shown = useRollingNumber(after);
  const over = amount > 0 && amount > available;
  return (
    <p className={`min-h-10 text-xs leading-5 ${over ? "text-hero-warn" : "text-hero-muted"}`}>
      Jatah aman {amount ? "jadi" : "sekarang"}{" "}
      <span className="font-semibold tabular-nums text-hero-ink"><BudgetAmount amount={shown} /></span> per hari.
      {over && " Ini memakai uang yang disisihkan untuk rencanamu."}
    </p>
  );
}

function Receipt({ saved, safePerDay, onAgain }: { saved: Saved; safePerDay: number | null; onAgain: () => void }) {
  const card = useRef<HTMLElement>(null);
  useEffect(() => {
    card.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);
  return (
    <section ref={card} tabIndex={-1} aria-label="Bukti pengeluaran" className="receipt outline-none">
      <div className="receipt-paper">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-canvas">
          <Icon name="check" strokeWidth={2.6} className="h-6 w-6" />
        </span>
        <div className="mt-4 text-sm font-medium text-accent"><Feedback plain /></div>
        <p className="mt-1 break-words text-4xl font-semibold tracking-[-.05em] tabular-nums">{rupiah(saved.amount)}</p>
        <dl className="mt-5 space-y-3 border-t border-dashed border-line/25 pt-5 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-muted">Untuk</dt><dd className="min-w-0 break-words text-right font-medium">{saved.name}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted">Tanggal</dt><dd className="text-right font-medium">{displayDay(saved.spentOn)}</dd></div>
          {safePerDay !== null && (
            <div className="flex justify-between gap-4"><dt className="text-muted">Jatah aman per hari</dt><dd className="text-right font-medium tabular-nums"><BudgetAmount amount={safePerDay} /></dd></div>
          )}
        </dl>
      </div>
      <div className="mt-7 space-y-3.5">
        <button type="button" className="primary w-full" onClick={onAgain}>Catat pengeluaran lain</button>
        <Link href="/hari-ini" className="secondary w-full">Lihat catatan hari ini</Link>
      </div>
    </section>
  );
}

function SaveArea() {
  const { result } = useActionForm();
  return (
    <div className="space-y-3">
      {result.status === "error" && <Feedback />}
      <div className="grid"><SubmitButton>Simpan pengeluaran</SubmitButton></div>
    </div>
  );
}

function AddExpenseForm({ onAgain, focusAmount, ...props }: AddExpenseProps & { onAgain: () => void; focusAmount: boolean }) {
  const { cycleId, start, lastDay, today, requestKey, receiptEnabled, available, remainingDays, suggestions } = props;
  const [digits, setDigits] = useState("");
  const [name, setName] = useState("");
  const [spentOn, setSpentOn] = useState(today);
  const [saved, setSaved] = useState<Saved | null>(null);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (focusAmount) top.current?.querySelector<HTMLInputElement>("input:not([type=hidden])")?.focus();
  }, [focusAmount]);
  const yesterday = dayKey(new Date(parseDay(today).getTime() - DAY_MS));
  const days = [
    { label: "Hari ini", date: today },
    { label: "Kemarin", date: yesterday },
  ].filter(({ date }) => date >= start && date <= lastDay);
  return (
    <ActionForm
      serverAction={saveExpenseAction}
      validate={validateExpense}
      onSuccess={(data) => {
        setSaved({ name: String(data.get("name")).trim(), amount: Number(data.get("amount")), spentOn: String(data.get("spentOn")) });
        setDigits("");
        setName("");
        setSpentOn(today);
      }}
    >
      {saved && <Receipt saved={saved} safePerDay={safePerDayAfter(available, remainingDays, 0)} onAgain={onAgain} />}
      {/* Tetap terpasang saat bukti tampil agar isian yang sudah dikosongkan tidak hilang dari formulir. */}
      <div hidden={saved !== null}>
        <div className="space-y-7">
          <input type="hidden" name="cycleId" value={cycleId} />
          <input type="hidden" name="requestKey" value={requestKey} />
          <ExpenseQuickInput
            start={start}
            lastDay={lastDay}
            today={today}
            receiptEnabled={receiptEnabled}
            onDraft={(draft) => {
              setDigits(String(draft.amount));
              setName(draft.name);
              setSpentOn(draft.spentOn ?? today);
            }}
          />
          <div ref={top} className="hero-card">
            <MoneyField
              label="Nominal (Rp)"
              name="amount"
              required
              min={1}
              placeholder="0"
              digits={digits}
              onValueChange={setDigits}
              display
            />
            <div className="mb-4 mt-2">
              <Impact available={available} remainingDays={remainingDays} amount={Number(digits)} />
            </div>
            <AmountPad digits={digits} onChange={setDigits} />
          </div>
          <div>
            <Field
              label="Untuk apa?"
              name="name"
              required
              maxLength={100}
              placeholder="Nama pengeluaran"
              autoComplete="off"
              value={name}
              onChange={(event) => setName(event.currentTarget.value)}
            />
            {suggestions.length > 0 && (
              <div role="group" aria-label="Sering dicatat" className="mt-3 flex flex-wrap gap-x-2 gap-y-2.5">
                {suggestions.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    aria-pressed={name === item.name}
                    onClick={() => {
                      setName(item.name);
                      if (!digits && item.amount) setDigits(String(item.amount));
                    }}
                    className="tile choice min-h-10 max-w-full truncate px-3.5 text-sm"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <Field
              label="Tanggal pengeluaran"
              type="date"
              name="spentOn"
              required
              min={start}
              max={lastDay}
              value={spentOn}
              onChange={(event) => setSpentOn(event.currentTarget.value)}
            />
            <div role="group" aria-label="Pilih cepat" className="mt-3 grid grid-cols-2 gap-2.5">
              {days.map(({ label, date }) => (
                <button key={date} type="button" aria-pressed={spentOn === date} onClick={() => setSpentOn(date)} className="tile choice min-h-11 px-3.5 text-sm font-medium">
                  {label}
                </button>
              ))}
            </div>
          </div>
          <details className="group">
            <summary className="secondary cursor-pointer list-none">
              <Icon name="edit" className="h-4 w-4 text-accent" />
              Catatan <span className="font-normal text-muted">(opsional)</span>
              <Icon name="down" className="h-4 w-4 text-muted transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <textarea aria-label="Catatan" className="field mt-4 min-h-24 resize-y" name="note" maxLength={500} />
          </details>
          <SaveArea />
        </div>
      </div>
    </ActionForm>
  );
}

export function AddExpense(props: AddExpenseProps) {
  const [form, setForm] = useState({ requestKey: props.requestKey, again: false });
  return (
    <AddExpenseForm
      {...props}
      key={form.requestKey}
      requestKey={form.requestKey}
      focusAmount={form.again}
      onAgain={() => setForm({ requestKey: crypto.randomUUID(), again: true })}
    />
  );
}
