import Link from "@/components/ui/app-link";
import { Icon, type IconName } from "@/components/ui/icon";

export function QuickKeys({ cycleId, hasTargets }: { cycleId: string; hasTargets: boolean }) {
  const keys: { href: string; label: string; name: string; icon: IconName; tour?: string }[] = [
    { href: "/tambah", label: "Catat", name: "Catat pengeluaran", icon: "edit" },
    { href: "/profil/template", label: "Rutin", name: `${hasTargets ? "Kelola" : "Tambah"} pengeluaran rutin`, icon: "calendar", tour: "rutin" },
    { href: "/tabungan", label: "Tabungan", name: "Buka tabungan", icon: "piggy" },
    { href: `/riwayat/${cycleId}`, label: "Periode", name: "Periode jatah berjalan", icon: "list" },
  ];
  return (
    <nav aria-label="Jalan pintas" className="grid grid-cols-4 gap-2.5">
      {keys.map((key) => (
        <Link key={key.href} href={key.href} aria-label={key.name} data-tour={key.tour} className="tile flex min-h-[4.75rem] flex-col items-center justify-center gap-1.5 text-[min(0.75rem,3.75vw)] font-medium">
          <Icon name={key.icon} className="h-6 w-6 text-accent" />
          {key.label}
        </Link>
      ))}
    </nav>
  );
}
