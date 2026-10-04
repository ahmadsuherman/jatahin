import AppLink from "@/components/ui/app-link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/shell/theme-provider";

export function PublicHeader() {
  return (
    <header className="flex items-center justify-between gap-3">
      <AppLink href="/" aria-label="Jatahin, halaman utama"><BrandLogo /></AppLink>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <AppLink href="/masuk" className="secondary">Masuk</AppLink>
      </div>
    </header>
  );
}
