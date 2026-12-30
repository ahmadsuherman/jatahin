import type { Metadata } from "next";
import { privateRobots } from "@/lib/seo";
import type { ReactNode } from "react";
import { requireUser } from "@/server/require-user";
import { AppShell } from "@/components/shell/app-shell";
import { db } from "@/server/db";
import { todayProgress } from "@/server/queries/cycles";
import { shouldShowTutorial } from "@/features/onboarding/tutorial-steps";
export const metadata: Metadata = { robots: privateRobots };
export const dynamic = "force-dynamic";
export default async function BudgetLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireUser();
  const [today, target] = await Promise.all([
    todayProgress(user.id),
    user.onboardingSeenAt
      ? null
      : db.dailyTarget.findFirst({
          where: { cycle: { userId: user.id } },
          select: { id: true },
        }),
  ]);
  return (
    <AppShell
      key={user.id}
      today={today}
      initialTutorialOpen={shouldShowTutorial(Boolean(user.onboardingSeenAt), Boolean(target))}
    >
      {children}
    </AppShell>
  );
}
