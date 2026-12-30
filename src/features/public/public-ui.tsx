import type { ReactNode } from "react";
import Image from "next/image";
import AppLink from "@/components/ui/app-link";
import { Icon, type IconName } from "@/components/ui/icon";
import type { KikiMood } from "@/domain/kiki-mood";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";

/** Pembuka halaman publik: kartu hijau dengan Kiki di sudutnya. */
export function PageIntro({ eyebrow, title, children, note, mood = "ready" }: { eyebrow: string; title: string; children?: ReactNode; note?: string; mood?: KikiMood }) {
  return (
    <header className="hero-card relative isolate overflow-hidden !p-6">
      <span aria-hidden="true" className="hero-rings" />
      <p className="eyebrow !text-hero-muted">{eyebrow}</p>
      <h1 className="page-title mt-3">{title}</h1>
      {/* Kiki mengambang di kanan agar teks panjang tetap memakai lebar penuh di bawahnya. */}
      <div className="mt-4 flow-root text-sm leading-6 text-hero-muted">
        <KikiMotionArtwork pose={mood} className="float-right -mr-2 ml-2 h-24 w-24" />
        <div className="space-y-3">
          {children}
          {note && <p className="text-xs">{note}</p>}
        </div>
      </div>
    </header>
  );
}

const tones = { accent: "bg-accent/15 text-accent", amber: "bg-amber/15 text-amber" } as const;
export type Tone = keyof typeof tones;

export function IconBadge({ icon, tone = "accent" }: { icon: IconName; tone?: Tone }) {
  return (
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
      <Icon name={icon} className="h-5 w-5" />
    </span>
  );
}

export function SectionHeading({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <div>
      <h2 id={id} className="text-2xl font-semibold leading-8 tracking-tight">{title}</h2>
      {children && <p className="mt-2 text-sm leading-6 text-muted">{children}</p>}
    </div>
  );
}

/** Ajakan penutup di akhir halaman publik. */
export function StartCard({ children }: { children?: ReactNode }) {
  return (
    <section aria-label="Mulai memakai Jatahin" className="hero-card reveal relative isolate overflow-hidden !p-6 text-center">
      <span aria-hidden="true" className="hero-rings" />
      <KikiMotionArtwork pose="ready" className="mx-auto h-28 w-28" />
      <p className="mt-3 text-2xl font-semibold leading-8 tracking-tight">Hari ini cukup.<br />Besok tetap aman.</p>
      <AppLink href="/masuk" className="primary warm-key mt-5 w-full">
        Mulai mengatur jatah <Icon name="arrow" className="h-4 w-4" />
      </AppLink>
      <p className="mt-4 text-xs leading-5 text-hero-muted">{children ?? "Gratis. Cukup akun Google."}</p>
    </section>
  );
}

/** Bingkai ponsel; gambar mengikuti tema terang atau gelap. */
export function PhoneFrame({ image, alt, priority = false, className = "" }: { image: string; alt: string; priority?: boolean; className?: string }) {
  const shared = { alt, fill: true, sizes: "(max-width: 420px) 75vw, 280px", priority } as const;
  return (
    <div className={`phone-frame ${className}`}>
      <div className="relative aspect-[1/2] overflow-hidden rounded-[1.6rem] bg-canvas">
        <Image {...shared} src={`/images/previews/${image}.png?v=4`} alt={alt} className="object-cover dark:hidden" />
        <Image {...shared} src={`/images/previews/${image}-dark.png?v=4`} alt={alt} className="hidden object-cover dark:block" />
      </div>
    </div>
  );
}

export function LinkTile({ href, icon, tone, label, note }: { href: string; icon: IconName; tone?: Tone; label: string; note: string }) {
  const body = (
    <>
      <IconBadge icon={icon} tone={tone} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink">{label}</span>
        <span className="mt-0.5 block break-words text-xs leading-5 text-muted">{note}</span>
      </span>
      <Icon name="chevron" className="h-4 w-4 shrink-0 text-muted" />
    </>
  );
  const className = "tile flex items-center gap-3 p-4";
  return href.startsWith("/")
    ? <AppLink href={href} className={className}>{body}</AppLink>
    : <a href={href} className={className}>{body}</a>;
}
