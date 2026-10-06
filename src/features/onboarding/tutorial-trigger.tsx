"use client";

import { Icon } from "@/components/ui/icon";
import { useOpenTutorial } from "./onboarding-provider";

export function TutorialTrigger() {
  const open = useOpenTutorial();
  return (
    <button
      type="button"
      onClick={open}
      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line/10 bg-surface/40 p-5 text-left"
    >
      <span>
        <span className="block font-semibold">Panduan Kiki</span>
        <span className="mt-1 block text-sm text-muted">
          Pelajari alur dari saldo awal sampai jatah harian
        </span>
      </span>
      <Icon name="chevron" className="h-5 w-5 shrink-0" />
    </button>
  );
}
