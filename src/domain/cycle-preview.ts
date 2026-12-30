import { calculateBudget } from "./calculate-budget";
import { cycleDayCount } from "./cycle-dates";
import type { TargetTemplate } from "./generate-daily-targets";
import { generateCycleTargets } from "./generate-cycle-targets";
import { ownDeposits, reservedForCycle, savedInCycle, type SavingGoalInput } from "./savings";

interface PreviewInput {
  depositAmount: number;
  startsOn: string;
  endsOn: string;
  today: string;
  templates: readonly TargetTemplate[];
  savingGoals: readonly SavingGoalInput[];
}

/** Perkiraan periode sebelum disimpan, dihitung dengan rumus yang sama seperti Beranda. */
export function cyclePreview({ depositAmount, startsOn, endsOn, today, templates, savingGoals }: PreviewInput) {
  if (!startsOn || !endsOn || startsOn > today) return null;
  const days = cycleDayCount(startsOn, endsOn);
  if (!(days >= 1 && days <= 62)) return null;
  const range = { startsOn, endsOn };
  const targets = generateCycleTargets(startsOn, endsOn, today, templates);
  const budget = calculateBudget({
    depositAmount,
    ...range,
    today,
    targets: targets.map((target) => ({ plannedAmount: target.plannedAmount, actualAmount: null, paidAt: null })),
    extras: [],
    savings: {
      saved: savingGoals.reduce((total, goal) => total + savedInCycle(ownDeposits(goal), range), 0),
      reserved: savingGoals.reduce((total, goal) => total + reservedForCycle(goal, range, today), 0),
    },
  });
  return { days, ...budget, free: budget.balance - budget.remainingTarget - budget.reserved };
}
