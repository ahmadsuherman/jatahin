"use client";
import Link from "@/components/ui/app-link";
import { LayoutGroup, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
const tabs: { href: string; label: string; icon: IconName; tour: string }[] = [
  { href: "/beranda", label: "Beranda", icon: "home", tour: "nav-beranda" },
  { href: "/hari-ini", label: "Hari Ini", icon: "check", tour: "nav-hari-ini" },
  { href: "/tambah", label: "Tambah", icon: "plus", tour: "nav-tambah" },
  { href: "/riwayat", label: "Riwayat", icon: "history", tour: "nav-riwayat" },
  { href: "/profil", label: "Pengaturan", icon: "settings", tour: "nav-pengaturan" },
];
const motionPreference = "(prefers-reduced-motion: reduce)";
function subscribeMotionPreference(listener: () => void) {
  const media = window.matchMedia(motionPreference);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
function getMotionPreference() {
  return window.matchMedia(motionPreference).matches;
}
function getServerMotionPreference() {
  return true;
}
export function BottomNav() {
  const pathname = usePathname();
  const reducedMotion = useSyncExternalStore(subscribeMotionPreference, getMotionPreference, getServerMotionPreference);
  const transition = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.8 };
  return (
    <nav
      aria-label="Navigasi utama"
      className="nav-safe fixed bottom-0 left-1/2 z-40 w-full max-w-app -translate-x-1/2 px-3"
    >
      <LayoutGroup id="bottom-navigation">
        <div className="liquid-dock grid grid-cols-5 gap-0.5 p-1.5">
          {tabs.map((tab) => {
            const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            const add = tab.href === "/tambah";
            return (
              <Link
                key={tab.href}
                href={tab.href}
                data-tour={tab.tour}
                aria-current={active ? "page" : undefined}
                className={`liquid-nav-link relative isolate flex min-h-16 min-w-0 items-center justify-center rounded-dock-tab text-[11px] ${active ? "font-semibold text-accent" : "font-medium text-muted"}`}
              >
                {active && (
                  <motion.span
                    aria-hidden="true"
                    className="liquid-tab-glass pointer-events-none absolute inset-0 rounded-dock-tab"
                    layoutId={reducedMotion ? undefined : "active-tab"}
                    initial={false}
                    transition={transition}
                  />
                )}
                <motion.span
                  className="relative z-10 flex min-h-16 w-full flex-col items-center justify-center gap-1"
                  tabIndex={-1}
                  whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                  transition={transition}
                >
                  <motion.span
                    tabIndex={-1}
                    initial={false}
                    animate={{ y: reducedMotion ? 0 : active && !add ? -2 : 0 }}
                    whileHover={reducedMotion ? undefined : { y: -2 }}
                    whileTap={reducedMotion || !add ? undefined : { rotate: 8, scale: 0.92 }}
                    transition={transition}
                    className={
                      add
                        ? "liquid-add-button -mt-1 flex h-11 w-11 items-center justify-center rounded-2xl border border-dock-highlight/40 bg-accent text-canvas shadow-dock-button"
                        : "flex h-7 w-10 items-center justify-center"
                    }
                  >
                    <Icon name={tab.icon} className={add ? "h-6 w-6" : "h-5 w-5"} />
                  </motion.span>
                  <span className="leading-4">{tab.label}</span>
                </motion.span>
              </Link>
            );
          })}
        </div>
      </LayoutGroup>
    </nav>
  );
}
