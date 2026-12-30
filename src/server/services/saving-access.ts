import { Prisma } from "@prisma/client";
import { InputError } from "../../lib/action-result";
import { MAX_ACTIVE_GOALS, withdrawable } from "../../domain/savings";

/** Target milik sendiri atau yang sedang diikuti. */
export const accessibleGoal = (userId: string): Prisma.SavingGoalWhereInput => ({
  OR: [{ userId }, { members: { some: { userId, leftAt: null } } }],
});

/** Mengunci target lebih dulu, karena beberapa orang bisa mengubahnya bersamaan. */
export async function openGoal(tx: Prisma.TransactionClient, userId: string, goalId: string) {
  await tx.$queryRaw`SELECT id FROM saving_goals WHERE id = ${goalId} FOR UPDATE`;
  return tx.savingGoal.findFirst({
    where: { id: goalId, ...accessibleGoal(userId) },
    include: {
      members: { where: { leftAt: null }, select: { userId: true } },
      deposits: { select: { id: true, userId: true, amount: true } },
    },
  });
}
export type OpenGoal = NonNullable<Awaited<ReturnType<typeof openGoal>>>;

export function availableFor(goal: OpenGoal, userId: string) {
  return withdrawable({
    ownerId: goal.userId, initialAmount: goal.initialAmount,
    memberIds: goal.members.map((member) => member.userId), deposits: goal.deposits,
  }, userId);
}

export async function checkActiveLimit(tx: Prisma.TransactionClient, userId: string, hint: string) {
  const active = await tx.savingGoal.count({ where: { ...accessibleGoal(userId), archivedAt: null, achievedAt: null } });
  if (active >= MAX_ACTIVE_GOALS) throw new InputError(`Maksimal ${MAX_ACTIVE_GOALS} target aktif. ${hint}`);
}
