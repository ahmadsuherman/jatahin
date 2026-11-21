import AppLink from "@/components/ui/app-link";
import { KikiArtwork } from "@/components/mascot/kiki-artwork";
import { ReleaseCard } from "@/features/changelog/release-card";
import { appRelease } from "@/lib/app-version";
import { publicPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = publicPageMetadata(
  "/changelog", "Pembaruan Jatahin — Versi dan changelog",
  "Lihat versi Jatahin yang terpasang dan catatan pembaruannya. Ikuti perkembangan fitur budgeting harian bersama Kiki.",
);

export default function ChangelogPage() {
  return (
    <>
      <header>
        <p className="eyebrow">Jatahin terus bertumbuh</p>
        <h1 className="page-title mt-4">Pembaruan Jatahin</h1>
        <p className="mt-4 text-sm leading-7 text-muted">Langkah kecil untuk membantu kamu mengatur jatah. Kenali fitur baru dan perbaikan di setiap versi.</p>
      </header>
      <div className="glass mt-7 flex items-center gap-4 px-5 py-4">
        <KikiArtwork className="h-20 w-20 shrink-0" />
        <div className="min-w-0">
          <p className="text-xs text-muted">Versi yang kamu gunakan</p>
          <p className="mt-1 break-all text-lg font-semibold tabular-nums text-accent">{appRelease.version ?? "Versi pengembangan"}</p>
        </div>
      </div>
      {appRelease.releases.length > 0 ? (
        <section aria-label="Riwayat pembaruan" className="ml-1 mt-9">
          {appRelease.releases.map((release, index) => (
            <ReleaseCard
              key={release.tag}
              release={release}
              current={release.tag === appRelease.version}
              expanded={index === 0 || release.tag === appRelease.version}
            />
          ))}
          {appRelease.releases.length > 1 && (
            <p className="mt-5 pl-6 text-xs text-muted">Ketuk versi sebelumnya untuk melihat rinciannya.</p>
          )}
        </section>
      ) : (
        <section className="mt-8 border-t border-line/10 pt-6">
          <h2 className="section-title">Catatan rilis segera hadir</h2>
          <p className="mt-3 text-sm leading-7 text-muted">Versi ini masih dalam pengembangan. Catatan pembaruan akan muncul setelah rilis resmi tersedia.</p>
        </section>
      )}
      <AppLink href="/" className="secondary mt-9 w-full">Kenalan dengan Jatahin</AppLink>
    </>
  );
}
