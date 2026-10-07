import AppLink from "@/components/ui/app-link";
import { VersionLink } from "@/features/changelog/version-link";

export function PublicFooter() {
  return (
    <footer className="safe-bottom border-t border-line/10 pt-5 text-xs leading-6 text-muted">
      <p>Jatahin — ruang untuk hidup, sampai gajian berikutnya.</p>
      <nav aria-label="Informasi Jatahin" className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        <AppLink href="/" className="text-accent underline underline-offset-4">Homepage</AppLink>
        <AppLink href="/tentang" className="text-accent underline underline-offset-4">Tentang Jatahin</AppLink>
        <AppLink href="/cara-pakai" className="text-accent underline underline-offset-4">Cara pakai</AppLink>
        <AppLink href="/kebijakan-privasi" className="text-accent underline underline-offset-4">Kebijakan Privasi</AppLink>
        <AppLink href="/traktir-kopi" className="text-accent underline underline-offset-4">Traktir kopi</AppLink>
        {/* <AppLink href="/changelog" className="text-accent underline underline-offset-4">Pembaruan Jatahin</AppLink> */}
      </nav>
      <div className="mt-3"><VersionLink /></div>
    </footer>
  );
}
