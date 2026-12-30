"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";

const storageKey = "jatahin-hide-amounts";
const AmountContext = createContext({ available: false, hidden: false, ready: true, toggle: () => {} });

export function AmountVisibility({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => {
      try {
        setHidden(localStorage.getItem(storageKey) === "hidden");
      } catch {
        setHidden(false);
      }
      setReady(true);
    };
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) sync();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  function toggle() {
    const next = !hidden;
    try {
      localStorage.setItem(storageKey, next ? "hidden" : "visible");
    } catch {}
    setHidden(next);
  }
  return <AmountContext.Provider value={{ available: true, hidden, ready, toggle }}>{children}</AmountContext.Provider>;
}

export function useAmountVisibility() {
  return useContext(AmountContext);
}

export function AmountVisibilityToggle({ className = "" }: { className?: string }) {
  const { available, hidden, ready, toggle } = useAmountVisibility();
  if (!available) return null;
  return (
    <button type="button" onClick={toggle} disabled={!ready} aria-pressed={hidden}
      aria-label={hidden ? "Tampilkan nominal" : "Sembunyikan nominal"}
      className={`secondary ${className} h-11 w-11 shrink-0 !p-0`}>
      <Icon name={hidden ? "eyeOff" : "eye"} className="h-5 w-5" />
    </button>
  );
}
