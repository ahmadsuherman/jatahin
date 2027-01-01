import { SupportPage } from "@/features/support/support-page";
import { publicPageMetadata } from "@/lib/seo";
import { sessionUser } from "@/server/require-user";
import { todayProgress } from "@/server/queries/cycles";
import { AppShell } from "@/components/shell/app-shell";
import { PublicShell } from "@/features/public/public-shell";

export const dynamic = "force-dynamic";
export const metadata = publicPageMetadata(
  "/traktir-kopi",
  "Traktir kopi untuk Jatahin — Dukungan sukarela",
  "Dukung pengembangan Jatahin lewat QRIS dengan nominal pilihanmu. Traktir kopi secara sukarela agar Jatahin terus dirawat dan dikembangkan.",
);

export default async function Support() {
  const user = await sessionUser();
  if (!user || user.deactivatedAt) return <PublicShell><SupportPage /></PublicShell>;
  return (
    <AppShell key={user.id} initialTutorialOpen={false} today={await todayProgress(user.id)}>
      <SupportPage />
    </AppShell>
  );
}
