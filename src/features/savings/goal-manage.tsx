"use client";
import { useState } from "react";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { archiveGoalAction, deleteDepositAction, updateGoalAction } from "./actions";
import { updateGoalSchema } from "./schema";

const validateUpdate = (data: FormData) => updateGoalSchema.safeParse(Object.fromEntries(data)).success;

export function GoalEditForm({ goal, tomorrow }: {
  goal: { id: string; version: number; name: string; targetAmount: number; targetOn: string };
  tomorrow: string;
}) {
  return (
    <ActionForm serverAction={updateGoalAction} validate={validateUpdate} className="space-y-5">
      <input type="hidden" name="id" value={goal.id} />
      <input type="hidden" name="version" value={goal.version} />
      <Field label="Nama target" name="name" required maxLength={100} defaultValue={goal.name} />
      <MoneyField label="Harga target (Rp)" name="targetAmount" required min={1} defaultValue={goal.targetAmount} />
      <Field label="Tanggal target" type="date" name="targetOn" required min={tomorrow} defaultValue={goal.targetOn} />
      <Feedback />
      <div className="grid"><SubmitButton>Simpan perubahan</SubmitButton></div>
    </ActionForm>
  );
}

export function ArchiveGoalButton({ id, version, archived }: { id: string; version: number; archived: boolean }) {
  return (
    <ActionForm serverAction={archiveGoalAction} className="grid gap-3">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="version" value={version} />
      <input type="hidden" name="archive" value={archived ? "restore" : "archive"} />
      <SubmitButton secondary>{archived ? "Aktifkan kembali" : "Arsipkan target"}</SubmitButton>
      <Feedback />
    </ActionForm>
  );
}

/** Hapus lewat dua langkah, karena catatan setoran tidak bisa dikembalikan. */
export function DeleteDepositButton({ id, label }: { id: string; label: string }) {
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <button type="button" onClick={() => setAsking(true)} aria-label={`Hapus ${label}`} className="secondary !min-h-9 shrink-0 !rounded-xl !px-3 !py-1 text-xs text-danger">
        Hapus
      </button>
    );
  return (
    <ActionForm serverAction={deleteDepositAction} className="w-full space-y-3 rounded-2xl bg-danger/10 p-3">
      <input type="hidden" name="id" value={id} />
      <p role="alert" className="text-xs leading-5">Hapus catatan ini? Dana terkumpul akan dihitung ulang dan catatannya tidak bisa dikembalikan.</p>
      <div className="grid grid-cols-2 gap-2">
        <DeleteSubmit />
        <button type="button" onClick={() => setAsking(false)} className="secondary !min-h-10 !rounded-xl text-xs">Batal</button>
      </div>
      <Feedback />
    </ActionForm>
  );
}

function DeleteSubmit() {
  const { pending } = useActionForm();
  return (
    <button type="submit" disabled={pending} className="secondary danger-key !min-h-10 !rounded-xl text-xs">
      {pending ? "Menghapus…" : "Ya, hapus"}
    </button>
  );
}
