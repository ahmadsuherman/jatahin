"use client";

import { SettingsRowBody, rowClass } from "@/features/settings/settings-list";
import { useOpenTutorial } from "./onboarding-provider";

export function TutorialTrigger() {
  const open = useOpenTutorial();
  return (
    <li className="group">
      <button type="button" onClick={open} className={rowClass}>
        <SettingsRowBody icon="book" color="orange" label="Panduan Kiki" />
      </button>
    </li>
  );
}
