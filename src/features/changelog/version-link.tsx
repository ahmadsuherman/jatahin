import AppLink from "@/components/ui/app-link";
import { appVersionLabel } from "@/lib/app-version";

export function VersionLink() {
  return (
    <AppLink href="/changelog" className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-6 text-muted underline decoration-line/25 underline-offset-4 hover:text-accent">
      <span className="min-w-0 [overflow-wrap:anywhere]">{appVersionLabel}</span>
      <span aria-hidden="true">·</span>
      <span>Lihat pembaruan</span>
    </AppLink>
  );
}
