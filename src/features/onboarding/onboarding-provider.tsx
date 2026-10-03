"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { KikiTutorial } from "./kiki-tutorial";

const OnboardingContext = createContext<(() => void) | null>(null);

export function OnboardingProvider({
  children,
  initialOpen,
}: {
  children: ReactNode;
  initialOpen: boolean;
}) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <OnboardingContext.Provider value={() => setOpen(true)}>
      {children}
      <KikiTutorial open={open} onClose={() => setOpen(false)} />
    </OnboardingContext.Provider>
  );
}

export function useOpenTutorial() {
  const open = useContext(OnboardingContext);
  if (!open) throw new Error("Panduan Kiki membutuhkan OnboardingProvider.");
  return open;
}
