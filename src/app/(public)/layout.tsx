import type { ReactNode } from "react";
import { auth } from "@/auth";
import { authIsConfigured } from "@/lib/env";
import { PublicShell } from "@/features/public/public-shell";

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const session = authIsConfigured() ? await auth() : null;
  return <PublicShell signedIn={Boolean(session?.user.id)}>{children}</PublicShell>;
}
