import Link from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";

export function SupportButton({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/traktir-kopi"
      aria-label="Traktir kopi untuk Jatahin"
      title={compact ? "Traktir kopi" : undefined}
      className={`secondary coffee-key shrink-0 !font-semibold ${compact ? "h-11 w-11 !p-0" : ""}`}
    >
      <Icon name="coffee" className="h-5 w-5" />
      {!compact && <span>Traktir kopi</span>}
    </Link>
  );
}
