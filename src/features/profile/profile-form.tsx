"use client";
import { saveProfileAction } from "./actions";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
export function ProfileForm({ paydayDay }: { paydayDay: number | null }) {
  return (
    <ActionForm
      serverAction={saveProfileAction}
      className="glass space-y-5 p-6"
    >
      <h2 className="section-title">Tanggal gajian</h2>
      <Field
        label="Biasanya gajian tanggal berapa?"
        name="paydayDay"
        type="number"
        min={1}
        max={31}
        required
        defaultValue={paydayDay ?? ""}
        placeholder="Tanggal 1–31"
        hint="Untuk bulan yang lebih pendek, tanggal mengikuti hari terakhir bulan. Kamu tetap bisa mengonfirmasi tanggal akhir saat membuat cycle."
      />
      <Feedback />
      <SubmitButton>Simpan tanggal gajian</SubmitButton>
    </ActionForm>
  );
}
