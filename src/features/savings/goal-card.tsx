import Link from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { displayDay } from "@/lib/calendar";
import type { SavingGoalView } from "@/server/queries/savings";
import { GoalRing } from "./goal-ring";
import { statusLabel } from "./status";

export function GoalCard({ goal }: { goal: SavingGoalView }) {
  const { evaluation, input } = goal;
  const badge = statusLabel[evaluation.status];
  return (
    <Link href={`/tabungan/${goal.id}`} className="tile flex items-center gap-4 p-4">
      <GoalRing progress={evaluation.progress} status={evaluation.status} className="h-16 w-16 text-sm" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap gap-1.5 text-[0.6875rem] font-semibold leading-4">
          <span className={`rounded-lg px-2 py-1 ${badge.className}`}>{badge.label}</span>
          {goal.people.length > 1 && <span className="rounded-lg bg-line/10 px-2 py-1 text-muted">Bersama · {goal.people.length} orang</span>}
        </span>
        <span className="mt-1.5 block break-words font-semibold leading-5">{goal.name}</span>
        <span className="mt-1 block text-xs leading-5 text-muted tabular-nums">
          <BudgetAmount amount={evaluation.saved} /> dari <BudgetAmount amount={input.targetAmount} />
        </span>
        <span className="block text-xs leading-5 text-muted tabular-nums">
          {evaluation.status === "tercapai"
            ? "Target terkumpul penuh"
            : evaluation.status === "terlewat"
              ? `Tanggal target ${displayDay(input.targetOn)} sudah lewat`
              : <>{goal.people.length > 1 && "Bagianmu "}<BudgetAmount amount={evaluation.dueToday} />/hari · {evaluation.daysLeft} hari lagi</>}
        </span>
      </span>
      <Icon name="chevron" className="h-5 w-5 shrink-0 text-muted" />
    </Link>
  );
}
