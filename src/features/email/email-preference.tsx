"use client";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Feedback, SubmitButton } from "@/components/ui/form-controls";
import { Icon } from "@/components/ui/icon";
import { emailPreferenceAction } from "./actions";

/** Halaman dari tautan di email. */
export function EmailPreferenceButton({ token, receiving }: { token: string; receiving: boolean }) {
  return (
    <ActionForm serverAction={emailPreferenceAction} className="grid gap-3">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="receive" value={String(!receiving)} />
      <SubmitButton>{receiving ? "Berhenti menerima email" : "Terima email lagi"}</SubmitButton>
      <Feedback />
    </ActionForm>
  );
}

function Switch({ receiving }: { receiving: boolean }) {
  const { pending } = useActionForm();
  return (
    <button type="submit" role="switch" aria-checked={receiving} aria-label="Email dari Jatahin" disabled={pending} className="switch-key">
      <span aria-hidden="true">{receiving && <Icon name="check" strokeWidth={3} className="h-4 w-4 text-accent" />}</span>
    </button>
  );
}
export function EmailPreferenceSwitch({ receiving }: { receiving: boolean }) {
  return (
    <section aria-label="Email dari Jatahin">
      <ActionForm serverAction={emailPreferenceAction} className="glass space-y-3 p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold">Email dari Jatahin</h2>
            <p className="mt-1 text-xs leading-5 text-muted">Sesekali pengingat, ucapan, dan kabar fitur baru.</p>
          </div>
          <input type="hidden" name="receive" value={String(!receiving)} />
          <Switch receiving={receiving} />
        </div>
        <Feedback />
      </ActionForm>
    </section>
  );
}
