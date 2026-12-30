import { requireUser } from "@/server/require-user";
import { activeCycle, cycleBudget } from "@/server/queries/cycles";
import { cycleSavings, savingsOverview } from "@/server/queries/savings";
import { dayKey, todayKey, DAY_MS } from "@/lib/calendar";
import { expenseSuggestions } from "@/domain/expense-draft";
import { AmountVisibility } from "@/features/budget/amount-visibility";
import { AddExpense } from "@/features/expenses/add-expense";
import { EmptyState } from "@/components/ui/empty-state";
import { receiptScanIsConfigured } from "@/lib/env";

// Dipakai sampai pengguna punya catatan sendiri di periode ini.
const starterNames = ["Makan", "Kopi", "Parkir", "Belanja"].map((name) => ({ name, amount: 0 }));

export default async function Add() {
  const user = await requireUser(),
    cycle = await activeCycle(user.id);
  if (!cycle)
    return (
      <EmptyState
        title="Buat periode jatah terlebih dahulu."
        description="Pengeluaran tambahan dicatat dalam periode jatah agar saldo sisa tetap akurat."
        href="/cycle/baru"
        action="Buat periode jatah"
      />
    );
  const budget = cycleBudget(cycle, cycleSavings(await savingsOverview(user.id), cycle));
  const today = todayKey();
  const end = dayKey(new Date(cycle.endsOn.getTime() - DAY_MS));
  const suggestions = expenseSuggestions(cycle.extraExpenses);
  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-muted">Di luar rencana</p>
        <h1 className="page-title mt-1">Catat yang terpakai.</h1>
      </header>
      <AmountVisibility>
        <AddExpense
          cycleId={cycle.id}
          start={dayKey(cycle.startsOn)}
          lastDay={end < today ? end : today}
          today={today}
          requestKey={crypto.randomUUID()}
          receiptEnabled={receiptScanIsConfigured()}
          available={budget.balance - budget.remainingTarget - budget.reserved}
          remainingDays={budget.remainingDays}
          suggestions={suggestions.length ? suggestions : starterNames}
        />
      </AmountVisibility>
    </div>
  );
}
