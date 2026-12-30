"use client";

import { ActionForm } from "@/components/ui/action-form";
import { Feedback, SubmitButton } from "@/components/ui/form-controls";
import { applyCycleRoutinesAction } from "./actions";

export function ApplyRoutinesForm({ cycleId }: { cycleId: string }) {
  return (
    <ActionForm serverAction={applyCycleRoutinesAction} onSuccess={() => window.location.assign("/beranda")} className="grid gap-3">
      <input type="hidden" name="cycleId" value={cycleId} />
      <SubmitButton>Terapkan ke periode jatah ini</SubmitButton>
      <Feedback />
    </ActionForm>
  );
}
