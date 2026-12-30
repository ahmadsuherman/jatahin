"use client";
import { tapHaptic } from "@/lib/appearance-store";
import { usePathname } from "next/navigation";
import {
  useEffect, useRef, useState,
  type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent,
} from "react";
import Link from "@/components/ui/app-link";
import { Icon, type IconName } from "@/components/ui/icon";
import { useCompactDock } from "./use-compact-dock";

export type TodayProgress = { paid: number; total: number };

const tabs: { href: string; label: string; icon: IconName; tour: string }[] = [
  { href: "/beranda", label: "Beranda", icon: "home", tour: "nav-beranda" },
  { href: "/hari-ini", label: "Hari Ini", icon: "check", tour: "nav-hari-ini" },
  { href: "/tambah", label: "Tambah", icon: "plus", tour: "nav-tambah" },
  { href: "/riwayat", label: "Riwayat", icon: "history", tour: "nav-riwayat" },
  { href: "/profil", label: "Pengaturan", icon: "settings", tour: "nav-pengaturan" },
];
const shortcuts: { href: string; label: string; icon: IconName }[] = [
  { href: "/tambah", label: "Catat pengeluaran", icon: "edit" },
  { href: "/profil/template", label: "Atur pengeluaran rutin", icon: "calendar" },
  { href: "/tabungan", label: "Buka tabungan", icon: "piggy" },
];
const HOLD_MS = 420;
const HOLD_TOLERANCE = 10;

/** Cincin yang terisi sesuai pengeluaran rutin yang sudah dibayar hari ini. */
function TodayIcon({ progress }: { progress?: TodayProgress }) {
  const ratio = progress?.total ? progress.paid / progress.total : 0;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-6 w-6">
      <circle cx="12" cy="12" r="9.5" strokeWidth="1.65" opacity={progress?.total ? 0.25 : 1} />
      {ratio > 0 && (
        <circle
          cx="12" cy="12" r="9.5" strokeWidth="2.25" pathLength={100}
          strokeDasharray={`${ratio * 100} 100`} transform="rotate(-90 12 12)"
          className="dock-progress text-accent"
        />
      )}
      <path d="m8 12.2 2.7 2.7L16 9.6" strokeWidth="1.8" />
    </svg>
  );
}

export function BottomNav({ today }: { today?: TodayProgress }) {
  const pathname = usePathname();
  const compact = useCompactDock(pathname);
  const dock = useRef<HTMLElement>(null);
  const hold = useRef<{ timer: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  // Keduanya dicatat bersama halaman asalnya, jadi otomatis batal setelah berpindah.
  const [tapped, setTapped] = useState<{ from: string; href: string } | null>(null);
  const [menuOn, setMenuOn] = useState<string | null>(null);
  const menuOpen = menuOn === pathname;

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  // Penanda langsung pindah saat ditekan, tanpa menunggu halaman selesai dimuat.
  const selected = tapped?.from === pathname ? tapped.href : tabs.find((tab) => isCurrent(tab.href))?.href;
  const index = tabs.findIndex((tab) => tab.href === selected);

  const addLink = () => dock.current?.querySelector<HTMLAnchorElement>('a[data-tour="nav-tambah"]');
  function closeMenu(restoreFocus = false) {
    setMenuOn(null);
    if (restoreFocus) addLink()?.focus();
  }

  useEffect(() => {
    if (menuOpen) dock.current?.querySelector<HTMLAnchorElement>("#menu-cepat a")?.focus({ preventScroll: true });
  }, [menuOpen]);
  useEffect(() => () => window.clearTimeout(hold.current?.timer), []);

  function cancelHold() {
    window.clearTimeout(hold.current?.timer);
    hold.current = null;
  }
  const holdHandlers = {
    onPointerDown(event: PointerEvent) {
      suppressClick.current = false;
      if (event.button !== 0) return;
      cancelHold();
      hold.current = {
        x: event.clientX,
        y: event.clientY,
        timer: window.setTimeout(() => {
          hold.current = null;
          suppressClick.current = true;
          tapHaptic(10);
          setMenuOn(pathname);
        }, HOLD_MS),
      };
    },
    onPointerMove(event: PointerEvent) {
      const start = hold.current;
      if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > HOLD_TOLERANCE) cancelHold();
    },
    onPointerUp: cancelHold,
    onPointerLeave: cancelHold,
    onPointerCancel: cancelHold,
    onContextMenu(event: MouseEvent) {
      // Tekan lama di Android memicu menu tautan bawaan; klik kanan mouse tetap normal.
      if (hold.current || suppressClick.current) event.preventDefault();
    },
    onKeyDown(event: KeyboardEvent) {
      suppressClick.current = false;
      if (event.key !== "ArrowUp") return;
      event.preventDefault();
      setMenuOn(pathname);
    },
    onClick(event: MouseEvent) {
      if (!suppressClick.current) return;
      suppressClick.current = false;
      event.preventDefault();
    },
  };

  function menuKeys(event: KeyboardEvent<HTMLElement>) {
    if (!menuOpen) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("#menu-cepat a"));
    const position = links.findIndex((link) => link === document.activeElement);
    if (position < 0) return;
    event.preventDefault();
    links[(position + (event.key === "ArrowDown" ? 1 : links.length - 1)) % links.length].focus();
  }

  return (
    <>
      {menuOpen && <div aria-hidden="true" className="dock-scrim fixed inset-0 z-30" onClick={() => closeMenu()} />}
      <nav
        ref={dock}
        aria-label="Navigasi utama"
        data-compact={compact && !menuOpen ? "" : undefined}
        onKeyDown={menuKeys}
        onBlur={(event) => {
          if (menuOpen && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
        }}
        className="dock-nav nav-safe pointer-events-none fixed bottom-0 left-1/2 z-40 w-full max-w-app -translate-x-1/2 px-3"
      >
        {menuOpen && (
          <ul id="menu-cepat" aria-label="Menu cepat" className="dock-menu pointer-events-auto mx-auto mb-6 w-64 rounded-panel border border-line/10 bg-dock p-2 shadow-dock">
            {shortcuts.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => closeMenu()}
                  className="flex min-h-12 items-center gap-3 rounded-2xl px-3 text-sm font-medium text-ink transition-colors hover:bg-dock-tint/60 focus-visible:!outline-offset-[-2px]"
                >
                  <Icon name={item.icon} className="h-5 w-5 shrink-0 text-accent" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div
          className="liquid-dock pointer-events-auto mx-auto grid grid-cols-5 p-1.5"
          style={{ "--dock-index": Math.max(index, 0) } as CSSProperties}
        >
          <span
            aria-hidden="true"
            data-hidden={index < 0 || selected === "/tambah" ? "" : undefined}
            className="dock-indicator pointer-events-none"
          >
            <span className="liquid-tab-glass block h-full w-full rounded-dock-tab" />
          </span>
          {tabs.map((tab) => {
            const active = tab.href === selected;
            const add = tab.href === "/tambah";
            const progress = tab.href === "/hari-ini" && today?.total ? today : undefined;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                data-tour={tab.tour}
                draggable={false}
                aria-current={isCurrent(tab.href) ? "page" : undefined}
                aria-describedby={progress ? "nav-progres-hari-ini" : undefined}
                {...(add ? { "aria-haspopup": true, "aria-expanded": menuOpen, "aria-controls": menuOpen ? "menu-cepat" : undefined, ...holdHandlers } : {})}
                onNavigate={() => {
                  closeMenu();
                  if (tab.href !== pathname) setTapped({ from: pathname, href: tab.href });
                }}
                className={`dock-link relative z-10 flex min-w-0 select-none flex-col items-center justify-center rounded-dock-tab ${active ? "font-semibold text-accent" : "font-medium text-muted"}`}
              >
                <span
                  className={add
                    ? "dock-add flex items-center justify-center rounded-full bg-accent text-canvas"
                    : "dock-icon flex h-7 items-center justify-center"}
                  data-open={add && menuOpen ? "" : undefined}
                >
                  {tab.href === "/hari-ini"
                    ? <TodayIcon progress={today} />
                    : <Icon name={tab.icon} className={add ? "h-6 w-6" : "h-[1.375rem] w-[1.375rem]"} strokeWidth={add ? 2 : undefined} />}
                </span>
                <span className="dock-label leading-4">{tab.label}</span>
              </Link>
            );
          })}
        </div>
        {today && today.total > 0 && (
          <span id="nav-progres-hari-ini" hidden>{today.paid} dari {today.total} pengeluaran rutin hari ini sudah dibayar</span>
        )}
      </nav>
    </>
  );
}
