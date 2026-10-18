import type { ReactNode } from "react";
import Link from "@/components/ui/app-link";
import { Icon, type IconName } from "@/components/ui/icon";

export const tileColors = {
  green: "bg-[#34C759]",
  red: "bg-[#FF3B30]",
  blue: "bg-[#007AFF]",
  indigo: "bg-[#5856D6]",
  orange: "bg-[#FF9500]",
  teal: "bg-[#30B0C7]",
  gray: "bg-[#8E8E93]",
} as const;
export type TileColor = keyof typeof tileColors;

export function SettingsGroup({ label, footer, children }: { label?: string; footer?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={label} className="space-y-2">
      {label && <h2 className="px-4 text-xs font-medium uppercase tracking-wide text-muted">{label}</h2>}
      <ul className="overflow-hidden rounded-2xl border border-line/10 bg-surface/70 shadow-glass backdrop-blur-xl">
        {children}
      </ul>
      {footer && <p className="px-4 text-xs leading-5 text-muted">{footer}</p>}
    </section>
  );
}

export function SettingsTile({ icon, color }: { icon: IconName; color: TileColor }) {
  return (
    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-white ${tileColors[color]}`}>
      <Icon name={icon} className="h-[18px] w-[18px]" strokeWidth={2} />
    </span>
  );
}

export function SettingsRowBody({ icon, color, label, value, chevron = true }: {
  icon: IconName; color: TileColor; label: string; value?: ReactNode; chevron?: boolean;
}) {
  return (
    <>
      <SettingsTile icon={icon} color={color} />
      <span className="flex min-h-[52px] min-w-0 flex-1 items-center gap-2 border-b border-line/10 py-3 pr-4 group-last:border-b-0">
        <span className="min-w-0 flex-1 truncate text-[15px] text-ink">{label}</span>
        {value !== undefined && <span className="min-w-0 truncate text-[15px] text-muted">{value}</span>}
        {chevron && <Icon name="chevron" className="h-4 w-4 shrink-0 text-muted/70" />}
      </span>
    </>
  );
}

export const rowClass =
  "flex w-full items-center gap-3 pl-4 text-left transition-colors hover:bg-line/5 active:bg-line/10 focus-visible:-outline-offset-2";

export function SettingsLink({ href, ...body }: Parameters<typeof SettingsRowBody>[0] & { href: string }) {
  return (
    <li className="group">
      <Link href={href} className={rowClass}>
        <SettingsRowBody {...body} />
      </Link>
    </li>
  );
}

export function SettingsSubpage({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <header>
        <Link href="/profil" className="-ml-1 inline-flex min-h-11 items-center gap-1 text-[15px] font-medium text-accent">
          <Icon name="back" className="h-5 w-5" />
          Pengaturan
        </Link>
        <h1 className="page-title mt-2">{title}</h1>
        {description && <p className="mt-2 text-sm leading-6 text-muted">{description}</p>}
      </header>
      {children}
    </div>
  );
}
