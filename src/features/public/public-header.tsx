import AppLink from "@/components/ui/app-link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/shell/theme-provider";
import { SupportButton } from "@/features/support/support-button";

export function PublicHeader({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <AppLink href="/" aria-label="Jatahin, halaman utama"><BrandLogo /></AppLink>
      <div className="flex shrink-0 items-center gap-2">
        <SupportButton compact />
        <ThemeToggle />
      </div>
    </header>
  );
}
