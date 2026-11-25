"use client";
import { useId, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { rupiah } from "@/lib/money";
import { useSpeechRecognition } from "@/lib/use-speech-recognition";
import { parseVoiceRoutine } from "@/features/expenses/voice-parser";
import { saveTemplateAction, archiveTemplateAction } from "./actions";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { templateSchema } from "./schema";

const validateTemplate = (data: FormData) => templateSchema.safeParse({
  ...Object.fromEntries(data), days: data.getAll("days"),
}).success;
export interface TemplateView {
  id: string;
  name: string;
  plannedAmount: number;
  activeDaysMask: number;
  sortOrder: number;
}
const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const dayNames = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
interface RoutineDraft {
  name: string;
  plannedAmount: number;
  mask: number;
}
type Notice = { tone: "info" | "error"; text: string } | null;

function RoutineVoiceInput({ onDraft }: { onDraft: (draft: RoutineDraft) => void }) {
  const [notice, setNotice] = useState<Notice>(null);
  const voice = useSpeechRecognition({
    onFinish(text) {
      if (!text.trim()) {
        setNotice({ tone: "error", text: "Suara belum terdengar. Coba lagi lebih dekat ke mikrofon." });
        return;
      }
      const result = parseVoiceRoutine(text);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      const mask = result.days.reduce((total, day) => total | Number(day), 0);
      onDraft({ name: result.name, plannedAmount: result.plannedAmount, mask });
      const chosen = dayNames.filter((_, index) => mask & (1 << index));
      setNotice({
        tone: "info",
        text: `Terisi: ${result.name}, ${rupiah(result.plannedAmount)} per hari, ${chosen.length === 7 ? "setiap hari" : chosen.join(", ")}. Periksa lalu simpan.`,
      });
    },
    onError: (text) => setNotice({ tone: "error", text }),
  });
  if (!voice.supported) return null;
  return (
    <div className="mb-5 space-y-3 border-b border-line/10 pb-5" data-tour="rutin-suara">
      <button
        type="button"
        className={`${voice.listening ? "primary" : "secondary"} w-full`}
        onClick={() => {
          if (!voice.listening) setNotice(null);
          voice.toggle();
        }}
        aria-pressed={voice.listening}
      >
        <Icon name="mic" className="h-4 w-4" />
        {voice.listening ? "Selesai bicara" : "Isi pakai suara"}
      </button>
      <p className="text-xs leading-relaxed text-muted">
        Sebutkan nama, anggaran per hari, dan harinya. Contoh: &ldquo;Sarapan 15 ribu setiap Senin sampai Jumat&rdquo;.
      </p>
      {voice.transcript && (
        <p className="rounded-xl bg-surface/60 px-3 py-2 text-sm italic text-muted" aria-live="polite">
          &ldquo;{voice.transcript}&rdquo;
        </p>
      )}
      {notice && (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={`rounded-xl px-3 py-2 text-sm leading-relaxed ${notice.tone === "error" ? "bg-danger/10 text-danger" : "bg-accent/10 text-accent"}`}
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}

export function TemplateForm({ template }: { template?: TemplateView }) {
  const daysHint = useId();
  const [draft, setDraft] = useState<{ index: number; value?: RoutineDraft; saved?: string }>({ index: 0 });
  const values = draft.value;
  return (
    <div className="glass p-6">
      {!template && (
        <RoutineVoiceInput onDraft={(value) => setDraft({ index: draft.index + 1, value })} />
      )}
      <ActionForm
        key={draft.index}
        serverAction={saveTemplateAction}
        validate={validateTemplate}
        onSuccess={() =>
          values
            ? setDraft({ index: draft.index + 1, saved: "Pengeluaran rutin tersimpan." })
            : draft.saved && setDraft({ index: draft.index })
        }
        className="space-y-5"
      >
        {template && <input type="hidden" name="id" value={template.id} />}
        <div className="space-y-5" data-tour={template ? undefined : "rutin-isi"}>
        <Field
          label="Nama pengeluaran"
          name="name"
          required
          maxLength={100}
          defaultValue={values?.name ?? template?.name}
          placeholder="Contoh: Sarapan"
        />
        <div className="grid gap-5">
          <MoneyField
            label="Anggaran per hari (Rp)"
            placeholder="20.000"
            name="plannedAmount"
            required
            min={0}
            defaultValue={values?.plannedAmount ?? template?.plannedAmount}
            hint="Untuk satu hari yang dipilih. Contoh: Rp15.000 untuk sarapan setiap Senin–Jumat."
          />
        </div>
        </div>
        <fieldset aria-describedby={daysHint} data-tour={template ? undefined : "rutin-hari"}>
          <legend className="mb-2 text-sm font-medium">Pilih hari pengeluaran</legend>
          <p id={daysHint} className="mb-3 text-xs leading-5 text-muted">
            Pilih minimal satu hari saat pengeluaran ini biasanya terjadi. Anggaran dihitung sekali untuk setiap hari yang dipilih.
          </p>
          <div className="flex flex-wrap gap-2">
            {days.map((day, index) => (
              <label key={day} className="cursor-pointer">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  name="days"
                  value={1 << index}
                  aria-label={dayNames[index]}
                  defaultChecked={
                    values
                      ? Boolean(values.mask & (1 << index))
                      : template
                        ? Boolean(template.activeDaysMask & (1 << index))
                        : true
                  }
                />
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line/15 text-xs peer-checked:border-accent/50 peer-checked:bg-accent/10 peer-checked:text-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                  {day}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <Feedback />
        {draft.saved && <Feedback result={{ status: "success", message: draft.saved }} />}
        <div data-tour={template ? undefined : "rutin-simpan"}>
          <SubmitButton>
            {template ? "Simpan perubahan" : "Tambah pengeluaran rutin"}
          </SubmitButton>
        </div>
      </ActionForm>
      {template && (
        <ActionForm
          serverAction={archiveTemplateAction}
          className="mt-4 border-t border-line/10 pt-4"
        >
          <input type="hidden" name="id" value={template.id} />
          <SubmitButton secondary>Arsipkan pengeluaran</SubmitButton>
          <Feedback />
        </ActionForm>
      )}
    </div>
  );
}
