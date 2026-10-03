import type { Metadata } from "next";
import { privateRobots } from "@/lib/seo";
import type { ReactNode } from "react";
import { requireUser } from "@/server/require-user";
import { AppShell } from "@/components/shell/app-shell";
export const metadata: Metadata = { robots: privateRobots };
export const dynamic = "force-dynamic";
export default async function BudgetLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireUser();
  return <AppShell>{children}</AppShell>;
}
