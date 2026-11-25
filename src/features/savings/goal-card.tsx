import Link from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { displayDay } from "@/lib/calendar";
import type { SavingGoalView } from "@/server/queries/savings";
import { statusLabel } from "./status";

export function GoalProgress({ progress, status }: { progress: number; status: string }) {
  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-line/10"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
    >
      <div
        className={`h-full rounded-full ${status === "tertinggal" ? "bg-amber" : status === "terlewat" ? "bg-danger" : "bg-accent"}`}
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}

export function GoalCard({ goal }: { goal: SavingGoalView }) {
  const { evaluation, input } = goal;
  const badge = statusLabel[evaluation.status];
  return (
    <Link href={`/tabungan/${goal.id}`} className="block rounded-2xl border border-line/10 bg-surface/40 p-4 transition-colors hover:bg-surface/70">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 break-words font-semibold">{goal.name}</p>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge.className}`}>{badge.label}</span>
      </div>
      <p className="mt-2 text-sm text-muted tabular-nums">
        <BudgetAmount amount={evaluation.saved} /> dari <BudgetAmount amount={input.targetAmount} /> · {Math.floor(evaluation.progress * 100)}%
      </p>
      <div className="mt-3">
        <GoalProgress progress={evaluation.progress} status={evaluation.status} />
      </div>
      <p className="mt-3 flex items-center justify-between gap-2 text-xs text-muted">
        <span>
          {evaluation.status === "tercapai"
            ? "Target terkumpul penuh"
            : evaluation.status === "terlewat"
              ? `Tanggal target ${displayDay(input.targetOn)} sudah lewat`
              : <>Nabung <BudgetAmount amount={evaluation.dueToday} />/hari · {evaluation.daysLeft} hari lagi</>}
        </span>
        <Icon name="chevron" className="h-4 w-4 shrink-0" />
      </p>
    </Link>
  );
}
