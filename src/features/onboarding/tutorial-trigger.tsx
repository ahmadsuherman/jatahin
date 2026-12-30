"use client";

import { SettingsRowBody, rowClass, rowItemClass } from "@/features/settings/settings-list";
import { useOpenTutorial } from "./onboarding-provider";

export function TutorialTrigger() {
  const open = useOpenTutorial();
  return (
    <li className={rowItemClass}>
      <button type="button" onClick={open} className={rowClass}>
        <SettingsRowBody icon="book" tone="amber" label="Panduan Kiki" note="Ulangi tur perkenalan" />
      </button>
    </li>
  );
}
