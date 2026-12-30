import AppLink from "@/components/ui/app-link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/shell/theme-provider";
import { SupportButton } from "@/features/support/support-button";
import { PublicNav } from "./public-nav";

export function PublicHeader() {
  return (
    <>
      <header className="flex items-center justify-between gap-3">
        <AppLink href="/" aria-label="Jatahin, halaman utama"><BrandLogo /></AppLink>
        <div className="flex shrink-0 items-center gap-2">
          <SupportButton compact />
          <ThemeToggle />
        </div>
      </header>
      <PublicNav />
    </>
  );
}
