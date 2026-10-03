"use client";
import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { brand } from "@/lib/brand";
import { Icon } from "@/components/ui/icon";
import type { ReactNode } from "react";
export function ThemeProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const sync = () =>
      setDark(document.documentElement.classList.contains("dark"));
    sync();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const change = () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(brand.themeKey);
      } catch {}
      if (!saved)
        document.documentElement.classList.toggle("dark", media.matches);
      sync();
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(brand.themeKey, next ? "dark" : "light");
    } catch {}
    setDark(next);
  }
  return (
    <button
      type="button"
      onClick={toggle}
      className="secondary h-11 w-11 !p-0"
      aria-label={dark ? "Gunakan tema terang" : "Gunakan tema gelap"}
    >
      <Icon name={dark ? "sun" : "moon"} className="h-5 w-5" />
    </button>
  );
}
