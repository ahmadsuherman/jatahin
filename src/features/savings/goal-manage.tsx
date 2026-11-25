"use client";
import { ActionForm } from "@/components/ui/action-form";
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
    <ActionForm key={goal.version} serverAction={updateGoalAction} validate={validateUpdate} className="space-y-4">
      <input type="hidden" name="id" value={goal.id} />
      <input type="hidden" name="version" value={goal.version} />
      <Field label="Nama target" name="name" required maxLength={100} defaultValue={goal.name} />
      <MoneyField label="Harga target (Rp)" name="targetAmount" required min={1} defaultValue={goal.targetAmount} />
      <Field label="Tanggal target" type="date" name="targetOn" required min={tomorrow} defaultValue={goal.targetOn} />
      <Feedback />
      <SubmitButton secondary>Simpan perubahan</SubmitButton>
    </ActionForm>
  );
}

export function ArchiveGoalButton({ id, version, archived }: { id: string; version: number; archived: boolean }) {
  return (
    <ActionForm serverAction={archiveGoalAction} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="version" value={version} />
      <input type="hidden" name="archive" value={archived ? "restore" : "archive"} />
      <SubmitButton secondary>{archived ? "Aktifkan kembali" : "Arsipkan target"}</SubmitButton>
      <Feedback />
    </ActionForm>
  );
}

export function DeleteDepositButton({ id }: { id: string }) {
  return (
    <ActionForm serverAction={deleteDepositAction} className="shrink-0">
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="min-h-11 px-2 text-xs font-medium text-danger">Hapus</button>
      <Feedback />
    </ActionForm>
  );
}
