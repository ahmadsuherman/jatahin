import type { IconName } from "@/components/ui/icon";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";
import { BudgetFormulas } from "./budget-formulas";
import { aboutIntro, aboutSections } from "./about-page-content";
import { IconBadge, LinkTile, PageIntro, StartCard, type Tone } from "./public-ui";

function Topic({ id, icon, tone, title, paragraphs }: { id: string; icon: IconName; tone?: Tone; title: string; paragraphs: readonly string[] }) {
  return (
    <section aria-labelledby={id} className="glass reveal p-5">
      <IconBadge icon={icon} tone={tone} />
      <h2 id={id} className="mt-4 text-xl font-semibold tracking-tight">{title}</h2>
      {paragraphs.map((text) => <p key={text} className="mt-3 text-sm leading-7 text-muted">{text}</p>)}
    </section>
  );
}

export function AboutPage() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <PageIntro eyebrow="Kenalan dengan Jatahin" title="Tentang Jatahin"><p>{aboutIntro}</p></PageIntro>
        <Topic id="periode-jatah" icon="calendar" {...aboutSections.periode} />
        <Topic id="tabungan" icon="piggy" tone="amber" {...aboutSections.tabungan} />
        <section aria-labelledby="teman-harian" className="kiki-card">
          <KikiMotionArtwork pose="ready" className="h-24 w-24 shrink-0" />
          <div className="min-w-0">
            <h2 id="teman-harian" className="text-lg font-semibold">{aboutSections.kiki.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{aboutSections.kiki.paragraphs[0]}</p>
          </div>
        </section>
        <Topic id="data-catatan" icon="shield" {...aboutSections.catatan} />
      </div>
      <BudgetFormulas />
      <div className="space-y-3">
        <LinkTile href="/cara-pakai" icon="book" label="Cara pakai" note="Panduan langkah demi langkah" />
        <LinkTile href="/kebijakan-privasi" icon="shield" tone="amber" label="Baca Kebijakan Privasi" note="Data yang dipakai dan pilihanmu" />
      </div>
      <StartCard />
    </div>
  );
}
