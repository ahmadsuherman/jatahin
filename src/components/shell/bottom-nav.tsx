"use client";
import Link from "@/components/ui/app-link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/icon";
const tabs: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Beranda", icon: "home" },
  { href: "/hari-ini", label: "Hari Ini", icon: "check" },
  { href: "/tambah", label: "Tambah", icon: "plus" },
  { href: "/riwayat", label: "Riwayat", icon: "history" },
  { href: "/profil", label: "Profil", icon: "user" },
];
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navigasi utama"
      className="nav-safe fixed bottom-0 left-1/2 w-full max-w-app -translate-x-1/2 z-40 border-t border-line/10 bg-surface/85 px-2 pt-2 backdrop-blur-2xl"
    >
      <div className="mx-auto grid max-w-app grid-cols-5">
        {tabs.map((tab) => {
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          const add = tab.href === "/tambah";
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] ${active ? "font-semibold text-accent" : "text-muted"}`}
            >
              <span
                className={
                  add
                    ? "-mt-5 flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-canvas bg-accent text-canvas shadow-lg"
                    : "flex h-7 w-10 items-center justify-center rounded-lg"
                }
              >
                <Icon name={tab.icon} className="h-5 w-5" />
              </span>
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
