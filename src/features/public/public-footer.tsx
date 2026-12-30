import AppLink from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { VersionLink } from "@/features/changelog/version-link";
import { contactEmail } from "./content/contact";

const links = [
  ["/", "Homepage"], ["/tentang", "Tentang Jatahin"], ["/cara-pakai", "Cara pakai"], ["/kontak", "Kontak"],
  ["/kebijakan-privasi", "Kebijakan Privasi"], ["/syarat-ketentuan", "Syarat & Ketentuan"], ["/traktir-kopi", "Traktir kopi"],
] as const;

export function PublicFooter() {
  return (
    <footer className="safe-bottom border-t border-line/10 pt-6 text-xs leading-6 text-muted">
      <p className="text-sm font-semibold text-ink">Jatahin — ruang untuk hidup, satu hari setiap kali.</p>
      <nav aria-label="Informasi Jatahin" className="mt-3 grid grid-cols-2 gap-x-3">
        {links.map(([href, label]) => (
          <AppLink key={href} href={href} className="row-press -mx-2 flex min-h-11 items-center px-2 text-sm font-medium text-ink">{label}</AppLink>
        ))}
      </nav>
      <a href={`mailto:${contactEmail}`} className="secondary mt-4 w-full">
        <Icon name="chat" className="h-4 w-4 text-accent" />{contactEmail}
      </a>
      <div className="mt-4"><VersionLink /></div>
    </footer>
  );
}
