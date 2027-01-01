import type { ReactNode } from "react";
import Link from "@/components/ui/app-link";
import { Icon, type IconName } from "@/components/ui/icon";

const tones = {
  accent: "bg-accent/15 text-accent",
  amber: "bg-amber/15 text-amber",
  neutral: "bg-line/10 text-ink",
} as const;
export type Tone = keyof typeof tones;

export function SettingsGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section aria-label={label}>
      <h2 className="section-title mb-3">{label}</h2>
      <ul className="glass px-2 py-1">{children}</ul>
    </section>
  );
}

function SettingsIcon({ icon, tone }: { icon: IconName; tone: Tone }) {
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
      <Icon name={icon} className="h-5 w-5" />
    </span>
  );
}

export function SettingsRowBody({ icon, tone = "accent", label, note, value }: {
  icon: IconName; tone?: Tone; label: string; note?: string; value?: ReactNode;
}) {
  return (
    <>
      <SettingsIcon icon={icon} tone={tone} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
        {note && <span className="mt-0.5 block text-xs leading-5 text-muted">{note}</span>}
      </span>
      {value !== undefined && <span className="shrink-0">{value}</span>}
      <Icon name="chevron" className="h-4 w-4 shrink-0 text-muted" />
    </>
  );
}

export const rowItemClass = "border-b border-line/10 py-1 last:border-0";
export const rowClass = "row-press flex min-h-[3.75rem] w-full items-center gap-3 px-2 py-2 text-left";

export function SettingsLink({ href, ...body }: Parameters<typeof SettingsRowBody>[0] & { href: string }) {
  return (
    <li className={rowItemClass}>
      <Link href={href} className={rowClass}>
        <SettingsRowBody {...body} />
      </Link>
    </li>
  );
}

/** Tombol besar untuk pengaturan yang paling sering dibuka. */
export function SettingsKey({ href, icon, tone, label, note }: {
  href: string; icon: IconName; tone: Tone; label: string; note: string;
}) {
  return (
    <Link href={href} className="tile flex flex-col p-4">
      <SettingsIcon icon={icon} tone={tone} />
      <span className="mt-3 text-sm font-semibold leading-5">{label}</span>
      <span className="mt-1 text-xs leading-5 text-muted">{note}</span>
    </Link>
  );
}

export function StatusPill({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1 text-[0.6875rem] font-semibold ${active ? "bg-accent/15 text-accent" : "bg-line/10 text-muted"}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${active ? "bg-accent" : "bg-muted/60"}`} />
      {children}
    </span>
  );
}

export function SettingsSubpage({ title, description, back: [href, label] = ["/profil", "Pengaturan"], children }: {
  title: string; description: string; back?: [href: string, label: string]; children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <header>
        <Link href={href} className="secondary !min-h-10 !gap-1.5 !rounded-xl !px-3 !py-1.5 text-xs">
          <Icon name="back" className="h-4 w-4" />
          {label}
        </Link>
        <h1 className="page-title mt-6">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      </header>
      {children}
    </div>
  );
}
