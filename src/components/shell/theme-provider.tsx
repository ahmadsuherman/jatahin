"use client";
import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { Icon } from "@/components/ui/icon";
import { PressFeedback } from "@/components/ui/press-feedback";
import { setThemeMode, useAppearance, watchAppearance } from "@/lib/appearance-store";
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { appearance } = useAppearance();
  useEffect(watchAppearance, []);
  return <MotionConfig reducedMotion={appearance.calm ? "always" : "user"}><PressFeedback />{children}</MotionConfig>;
}
export function ThemeToggle() {
  const { dark } = useAppearance();
  return (
    <button
      type="button"
      onClick={() => setThemeMode(dark ? "terang" : "gelap")}
      className="secondary h-11 w-11 !p-0"
      aria-label={dark ? "Gunakan tema terang" : "Gunakan tema gelap"}
    >
      <Icon name={dark ? "sun" : "moon"} className="h-5 w-5" />
    </button>
  );
}
