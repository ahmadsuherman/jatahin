import { ReleaseCard } from "@/features/changelog/release-card";
import { LinkTile, PageIntro } from "@/features/public/public-ui";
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
      <PageIntro eyebrow="Jatahin terus bertumbuh" title="Pembaruan Jatahin">
        <p>Kenali fitur baru dan perbaikan di setiap versi.</p>
        <p>
          <span className="block text-xs">Versi yang kamu gunakan</span>
          <span className="mt-1 block break-words text-lg font-semibold tabular-nums text-hero-ink">{appRelease.version ?? "Versi pengembangan"}</span>
        </p>
      </PageIntro>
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
      <div className="mt-9"><LinkTile href="/" icon="home" label="Kenalan dengan Jatahin" note="Lihat cara kerjanya di halaman utama" /></div>
    </>
  );
}
