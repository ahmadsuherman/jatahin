import { SupportPage } from "@/features/support/support-page";
import { publicPageMetadata } from "@/lib/seo";
import { auth } from "@/auth";
import { todayProgress } from "@/server/queries/cycles";
import { authIsConfigured } from "@/lib/env";
import { AppShell } from "@/components/shell/app-shell";
import { PublicShell } from "@/features/public/public-shell";

export const dynamic = "force-dynamic";
export const metadata = publicPageMetadata(
  "/traktir-kopi",
  "Traktir kopi untuk Jatahin — Dukungan sukarela",
  "Dukung pengembangan Jatahin lewat QRIS dengan nominal pilihanmu. Traktir kopi secara sukarela agar Jatahin terus dirawat dan dikembangkan.",
);

export default async function Support() {
  const session = authIsConfigured() ? await auth() : null;
  if (!session?.user.id) return <PublicShell><SupportPage /></PublicShell>;
  return (
    <AppShell key={session.user.id} initialTutorialOpen={false} today={await todayProgress(session.user.id)}>
      <SupportPage />
    </AppShell>
  );
}
