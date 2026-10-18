import { requireUser } from "@/server/require-user";
import { activeCycle } from "@/server/queries/cycles";
import { dayKey, todayKey, DAY_MS } from "@/lib/calendar";
import { ExpenseForm } from "@/features/expenses/expense-form";
import { EmptyState } from "@/components/ui/empty-state";
import { receiptScanIsConfigured } from "@/lib/env";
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
  return (
    <div className="mx-auto max-w-xl space-y-7">
      <header>
        <p className="eyebrow">Di luar rencana</p>
        <h1 className="page-title mt-3">Catat yang terpakai.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Kebutuhan mendadak juga punya tempat dalam catatanmu.
        </p>
      </header>
      <div className="glass space-y-5 p-6">
        <ExpenseForm
          cycleId={cycle.id}
          start={dayKey(cycle.startsOn)}
          end={dayKey(new Date(cycle.endsOn.getTime() - DAY_MS))}
          today={todayKey()}
          requestKey={crypto.randomUUID()}
          receiptEnabled={receiptScanIsConfigured()}
        />
      </div>
    </div>
  );
}
