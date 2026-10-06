"use client";

import { useId, useState } from "react";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Feedback, SubmitButton } from "@/components/ui/form-controls";
import { feedbackCategories } from "./categories";
import { sendFeedbackAction } from "./actions";
import { feedbackSchema } from "./schema";

const validateFeedback = (data: FormData) => feedbackSchema.safeParse(Object.fromEntries(data)).success;

function FeedbackFields({
  available,
  onReset,
}: {
  available: boolean;
  onReset: () => void;
}) {
  const { pending, result } = useActionForm();
  const id = useId();
  const [length, setLength] = useState(0);
  if (result.status === "success")
    return (
      <div className="space-y-4">
        <Feedback />
        <button type="button" className="secondary" onClick={onReset}>
          Kirim masukan lain
        </button>
      </div>
    );
  return (
    <fieldset disabled={!available || pending} className="space-y-5">
      <label className="block space-y-2">
        <span className="text-sm font-medium">Jenis masukan</span>
        <select
          name="category"
          className="field"
          defaultValue="feature"
          required
        >
          {Object.entries(feedbackCategories).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="space-y-2">
        <label htmlFor={id} className="block space-y-2">
          <span className="text-sm font-medium">Masukanmu</span>
          <textarea
            id={id}
            name="message"
            className="field min-h-32 resize-y"
            rows={4}
            minLength={10}
            maxLength={2000}
            required
            placeholder="Fitur apa yang kamu butuhkan, atau bagian mana yang bisa dibuat lebih baik?"
            aria-describedby={`${id}-hint ${id}-length`}
            onChange={(event) => setLength(event.target.value.length)}
          />
        </label>
        <div className="flex justify-between gap-3 text-xs text-muted">
          <p id={`${id}-hint`}>Minimal 10 karakter.</p>
          <span id={`${id}-length`} className="text-right tabular-nums">{length}/2.000 karakter</span>
        </div>
      </div>
      <p className="text-xs leading-5 text-muted">
        Nama dan email akunmu ikut dikirim ke pengelola Jatahin untuk memudahkan
        tindak lanjut.
      </p>
      <Feedback />
      <SubmitButton>Kirim masukan</SubmitButton>
    </fieldset>
  );
}

export function FeedbackForm({ available }: { available: boolean }) {
  const [generation, setGeneration] = useState(0);
  return (
    <section className="glass space-y-5 p-6" aria-labelledby="feedback-title">
      <div>
        <h2 id="feedback-title" className="section-title">
          Masukan untuk Jatahin
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Punya ide fitur atau menemukan masalah? Ceritakan di sini.
        </p>
      </div>
      {!available && (
        <p
          role="status"
          className="rounded-xl bg-amber/10 px-3 py-2 text-sm leading-6 text-muted"
        >
          Layanan masukan sedang disiapkan. Silakan kembali lagi nanti.
        </p>
      )}
      <ActionForm key={generation} serverAction={sendFeedbackAction} validate={validateFeedback}>
        <FeedbackFields
          available={available}
          onReset={() => setGeneration((value) => value + 1)}
        />
      </ActionForm>
    </section>
  );
}
