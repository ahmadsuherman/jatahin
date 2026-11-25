import Link from "@/components/ui/app-link";
import { requireUser } from "@/server/require-user";
import { currentCycle } from "@/server/queries/cycles";
import { savingsOverview } from "@/server/queries/savings";
import { db } from "@/server/db";
import { dayKey, todayKey, DAY_MS, parseDay } from "@/lib/calendar";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { GoalForm } from "@/features/savings/goal-form";
import { MAX_ACTIVE_GOALS } from "@/domain/savings";

export default async function NewGoal() {
  const user = await requireUser();
  const [overview, running] = await Promise.all([savingsOverview(user.id), currentCycle(user.id)]);
  const today = todayKey();
  const cycle = running
    ? await db.cycle.findUnique({ where: { id: running.id }, select: { startsOn: true, endsOn: true, depositAmount: true } })
    : null;
  return (
    <div className="mx-auto max-w-xl space-y-7">
      <header>
        <Link href="/tabungan" className="-ml-1 inline-flex min-h-11 items-center gap-1 text-[15px] font-medium text-accent">
          <Icon name="back" className="h-5 w-5" />
          Tabungan
        </Link>
        <h1 className="page-title mt-2">Target baru.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Jatahin menghitung jatah nabung per hari dan menyisihkannya dari jatah aman harianmu.
        </p>
      </header>
      {overview.active.length >= MAX_ACTIVE_GOALS ? (
        <EmptyState
          title={`Sudah ada ${MAX_ACTIVE_GOALS} target aktif.`}
          description="Selesaikan atau arsipkan salah satu target agar tabunganmu tetap fokus."
          href="/tabungan"
          action="Lihat tabungan"
          icon="wallet"
        />
      ) : (
        <GoalForm
          today={today}
          tomorrow={new Date(parseDay(today).getTime() + DAY_MS).toISOString().slice(0, 10)}
          requestKey={crypto.randomUUID()}
          cycle={cycle ? { startsOn: dayKey(cycle.startsOn), endsOn: dayKey(cycle.endsOn), depositAmount: cycle.depositAmount } : null}
        />
      )}
    </div>
  );
}
