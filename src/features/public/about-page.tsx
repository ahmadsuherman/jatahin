import AppLink from "@/components/ui/app-link";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";
import { BudgetFormulas } from "./budget-formulas";
import { aboutIntro, aboutSections } from "./about-page-content";

export function AboutPage() {
  return (
    <>
      <header>
        <p className="eyebrow">Kenalan dengan Jatahin</p>
        <h1 className="page-title mt-4">Tentang Jatahin</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          {aboutIntro}
        </p>
      </header>
      <section aria-labelledby="periode-jatah" className="mt-8 border-t border-line/15 pt-6">
        <h2 id="periode-jatah" className="text-xl font-semibold tracking-tight">{aboutSections.periode.title}</h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          {aboutSections.periode.paragraphs[0]}
        </p>
        <p className="mt-3 text-sm leading-7 text-muted">
          {aboutSections.periode.paragraphs[1]}
        </p>
        <p className="mt-3 text-sm leading-7 text-muted">
          {aboutSections.periode.paragraphs[2]}
        </p>
      </section>
      <section aria-labelledby="tabungan" className="mt-8 border-t border-line/15 pt-6">
        <h2 id="tabungan" className="text-xl font-semibold tracking-tight">{aboutSections.tabungan.title}</h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          {aboutSections.tabungan.paragraphs[0]}
        </p>
        <p className="mt-3 text-sm leading-7 text-muted">
          {aboutSections.tabungan.paragraphs[1]}
        </p>
      </section>
      <section aria-labelledby="teman-harian" className="mt-7 flex items-start gap-4">
        <KikiMotionArtwork pose="ready" className="h-24 w-24 shrink-0" />
        <div>
          <h2 id="teman-harian" className="text-lg font-semibold">{aboutSections.kiki.title}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            {aboutSections.kiki.paragraphs[0]}
          </p>
        </div>
      </section>
      <BudgetFormulas />
      <section aria-labelledby="data-catatan" className="mt-8 border-t border-line/15 pt-6">
        <h2 id="data-catatan" className="text-xl font-semibold tracking-tight">{aboutSections.catatan.title}</h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          {aboutSections.catatan.paragraphs[0]}
        </p>
        <AppLink href="/kebijakan-privasi" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">Baca Kebijakan Privasi</AppLink>
      </section>
      <AppLink href="/masuk" className="primary mt-7 w-full">Mulai mengatur jatah</AppLink>
      <div className="mt-4 flex flex-wrap justify-between gap-3 text-sm">
        <AppLink href="/" className="inline-flex min-h-11 items-center text-accent">Kembali ke homepage</AppLink>
        <AppLink href="/cara-pakai" className="inline-flex min-h-11 items-center text-accent">Lihat panduan langkah demi langkah</AppLink>
      </div>
    </>
  );
}
