"use client";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Feedback } from "@/components/ui/form-controls";
import { acceptInviteAction } from "./actions";

function JoinButton() {
  const { pending } = useActionForm();
  return <button type="submit" disabled={pending} className="primary">{pending ? "Bergabung…" : "Gabung menabung"}</button>;
}

export function AcceptInvite({ token }: { token: string }) {
  return (
    <ActionForm serverAction={acceptInviteAction} className="grid gap-3">
      <input type="hidden" name="token" value={token} />
      <JoinButton />
      <Feedback />
    </ActionForm>
  );
}
