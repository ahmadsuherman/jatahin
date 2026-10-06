import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { cycleHistory } from "@/server/queries/history";
import { dayKey, displayDay, todayKey } from "@/lib/calendar";
import { rupiah } from "@/lib/money";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
export default async function History() {
  const user = await requireUser(),
    cycles = await cycleHistory(user.id),
    today = todayKey();
  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Setiap periode jatah, ada ceritanya</p>
          <h1 className="page-title mt-3">Riwayat jatahmu.</h1>
        </div>
        <Link href="/cycle/baru" className="secondary">
          <Icon name="plus" className="h-4 w-4" />
          Periode jatah baru
        </Link>
      </header>
      {cycles.length ? (
        <div className="border-y border-line/10">
          {cycles.map((cycle) => (
            <Link
              key={cycle.id}
              href={`/riwayat/${cycle.id}`}
              className="flex items-center justify-between gap-4 border-b border-line/10 py-6 last:border-0"
            >
              <div>
                <span className="eyebrow !text-[10px]">
                  {dayKey(cycle.startsOn) <= today &&
                  dayKey(cycle.endsOn) > today
                    ? "Sedang berjalan"
                    : "Selesai"}
                </span>
                <p className="mt-2 text-sm font-semibold">
                  {displayDay(cycle.startsOn)} → {displayDay(cycle.endsOn)}
                </p>
                <p className="mt-2 text-xs text-muted">
                  {cycle._count.dailyTargets} target ·{" "}
                  {cycle._count.extraExpenses} tambahan
                </p>
              </div>
              <span className="flex items-center gap-3">
                <span className="text-sm font-medium tabular-nums">
                  {rupiah(cycle.depositAmount)}
                </span>
                <Icon name="chevron" className="h-5 w-5 shrink-0" />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Catatanmu dimulai dari sini."
          description="Setelah membuat periode jatah, seluruh periode dan pengeluaranmu bisa ditelusuri di sini."
          href="/cycle/baru"
          action="Buat periode jatah"
          icon="history"
        />
      )}
    </div>
  );
}
