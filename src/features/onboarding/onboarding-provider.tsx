"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { finishTutorialAction } from "./actions";
import { KikiTour } from "./kiki-tour";
import { TOUR_ROUTE, tutorialSteps } from "./tutorial-steps";

interface Onboarding {
  open: () => void;
  /** Panduan utama sedang tampil; tur halaman menunggu sampai selesai. */
  active: boolean;
}

const OnboardingContext = createContext<Onboarding | null>(null);

function finishMainTour(intent: "complete" | "skip") {
  const form = new FormData();
  form.set("intent", intent);
  return finishTutorialAction(form);
}

export function OnboardingProvider({
  children,
  initialOpen,
}: {
  children: ReactNode;
  initialOpen: boolean;
}) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <OnboardingContext.Provider value={{ open: () => setOpen(true), active: open }}>
      {children}
      <KikiTour
        open={open}
        steps={tutorialSteps}
        route={TOUR_ROUTE}
        onFinish={finishMainTour}
        onClose={() => setOpen(false)}
      />
    </OnboardingContext.Provider>
  );
}

function useOnboarding() {
  const value = useContext(OnboardingContext);
  if (!value) throw new Error("Panduan Kiki membutuhkan OnboardingProvider.");
  return value;
}

export function useOpenTutorial() {
  return useOnboarding().open;
}

export function useMainTourActive() {
  return useOnboarding().active;
}
