"use client";
import { useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { rupiah } from "@/lib/money";
import { useSpeechRecognition } from "@/lib/use-speech-recognition";
import { parseVoiceRoutine } from "@/features/expenses/voice-parser";
import { saveTemplateAction, archiveTemplateAction } from "./actions";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Feedback, SubmitButton } from "@/components/ui/form-controls";
import { MoneyField } from "@/components/ui/money-field";
import { templateSchema } from "./schema";
import { isMonthly, monthDaysFromMask, scheduleLabel } from "@/domain/routine-schedule";

const validateTemplate = (data: FormData) => templateSchema.safeParse({
  ...Object.fromEntries(data), days: data.getAll("days"), monthDays: data.getAll("monthDays"),
}).success;
export interface TemplateView {
  id: string;
  name: string;
  plannedAmount: number;
  activeDaysMask: number;
  monthDaysMask: number;
  sortOrder: number;
}
const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const dayNames = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
interface RoutineDraft {
  name: string;
  plannedAmount: number;
  mask: number;
  monthMask: number;
}
type Schedule = "weekly" | "monthly";
const monthDays = Array.from({ length: 31 }, (_, index) => index + 1);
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
      const monthMask = (result.monthDays ?? []).reduce((total, day) => total | 2 ** (Number(day) - 1), 0) >>> 0;
      onDraft({ name: result.name, plannedAmount: result.plannedAmount, mask, monthMask });
      const schedule = { activeDaysMask: mask, monthDaysMask: monthMask };
      setNotice({
        tone: "info",
        text: `Terisi: ${result.name}, ${rupiah(result.plannedAmount)} per ${monthMask ? "tanggal" : "hari"}, ${scheduleLabel(schedule).toLowerCase()}. Periksa lalu simpan.`,
      });
    },
    onError: (text) => setNotice({ tone: "error", text }),
  });
  if (!voice.supported) return null;
  return (
    <div className="mb-5 space-y-3 border-b border-line/10 pb-5" data-tour="rutin-suara">
      <button
        type="button"
        className="tile choice flex min-h-14 w-full items-center justify-center gap-2.5 px-3 text-sm font-medium"
        onClick={() => {
          if (!voice.listening) setNotice(null);
          voice.toggle();
        }}
        aria-pressed={voice.listening}
      >
        {voice.listening ? (
          <span aria-hidden="true" className="voice-bars"><i /><i /><i /><i /></span>
        ) : (
          <Icon name="mic" className="h-5 w-5 text-accent" />
        )}
        {voice.listening ? "Selesai bicara" : "Isi pakai suara"}
      </button>
      <p className="pt-1 text-xs leading-5 text-muted">
        Contoh: &ldquo;Sarapan 15 ribu setiap Senin sampai Jumat&rdquo; atau &ldquo;Listrik 300 ribu setiap tanggal 15&rdquo;.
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

export function TemplateForm({ template, periodEnd }: { template?: TemplateView; periodEnd?: string }) {
  const daysHint = useId();
  const applyHint = useId();
  const [draft, setDraft] = useState<{ index: number; value?: RoutineDraft; saved?: string }>({ index: 0 });
  const values = draft.value;
  const [schedule, setSchedule] = useState<Schedule>(template && isMonthly(template) ? "monthly" : "weekly");
  const monthly = schedule === "monthly";
  const chosenMonthDays = values
    ? monthDaysFromMask(values.monthMask)
    : template
      ? monthDaysFromMask(template.monthDaysMask)
      : [];
  const dayGroup = useRef<HTMLDivElement>(null);
  // Pilihan cepat menekan kotak hari yang sama, jadi tetap satu sumber data.
  function chooseDays(mask: number) {
    dayGroup.current?.querySelectorAll<HTMLInputElement>('input[name="days"]').forEach((input) => {
      if (input.checked !== Boolean(Number(input.value) & mask)) input.click();
    });
  }
  return (
    <div className={template ? undefined : "glass p-5"}>
      {!template && (
        <RoutineVoiceInput
          onDraft={(value) => {
            setSchedule(value.monthMask ? "monthly" : "weekly");
            setDraft({ index: draft.index + 1, value });
          }}
        />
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
          placeholder={monthly ? "Contoh: Listrik" : "Contoh: Sarapan"}
        />
          <MoneyField
            label={monthly ? "Anggaran per tanggal (Rp)" : "Anggaran per hari (Rp)"}
            placeholder={monthly ? "300.000" : "20.000"}
            name="plannedAmount"
            required
            min={0}
            defaultValue={values?.plannedAmount ?? template?.plannedAmount}
            hint={monthly
              ? "Untuk satu tanggal yang dipilih. Contoh: Rp300.000 untuk listrik setiap tanggal 15."
              : "Untuk satu hari yang dipilih. Contoh: Rp15.000 untuk sarapan setiap Senin–Jumat."}
          />
        </div>
        <fieldset aria-describedby={daysHint} data-tour={template ? undefined : "rutin-hari"}>
          <legend className="mb-2 text-sm font-medium">Jadwal pengeluaran</legend>
          <div className="mb-4 grid grid-cols-2 gap-2.5">
            {([["weekly", "Hari tiap minggu"], ["monthly", "Tanggal tiap bulan"]] as const).map(([value, label]) => (
              <label key={value} className="tile choice press relative flex min-h-12 cursor-pointer items-center justify-center px-2 text-center text-xs font-medium leading-4">
                <input
                  type="radio"
                  className="choice-input"
                  name="schedule"
                  value={value}
                  checked={schedule === value}
                  onChange={() => setSchedule(value)}
                />
                {label}
              </label>
            ))}
          </div>
          <p id={daysHint} className="mb-3 text-xs leading-5 text-muted">
            {monthly
              ? "Pilih tanggal saat pengeluaran ini biasanya dibayar, misalnya listrik atau internet. Tanggal 29–31 jatuh di hari terakhir pada bulan yang lebih pendek."
              : "Pilih minimal satu hari saat pengeluaran ini biasanya terjadi. Anggaran dihitung sekali untuk setiap hari yang dipilih."}
          </p>
          {monthly ? (
            <div role="group" aria-label="Pilih tanggal pengeluaran" className="grid grid-cols-7 gap-x-1.5 gap-y-2.5 pb-1">
              {monthDays.map((day) => (
                <label key={day} className="tile choice press relative flex h-10 cursor-pointer items-center justify-center !rounded-xl text-xs font-medium tabular-nums">
                  <input
                    type="checkbox"
                    className="choice-input"
                    name="monthDays"
                    value={day}
                    aria-label={`Tanggal ${day}`}
                    defaultChecked={chosenMonthDays.includes(day)}
                  />
                  {day}
                </label>
              ))}
            </div>
          ) : (
            <>
              <div ref={dayGroup} role="group" aria-label="Pilih hari pengeluaran" className="grid grid-cols-7 gap-1.5">
                {days.map((day, index) => (
                  <label key={day} className="tile choice press relative flex h-12 cursor-pointer items-center justify-center !rounded-xl text-xs font-medium">
                    <input
                      type="checkbox"
                      className="choice-input"
                      name="days"
                      value={1 << index}
                      aria-label={dayNames[index]}
                      defaultChecked={
                        values
                          ? values.monthMask
                            ? true
                            : Boolean(values.mask & (1 << index))
                          : template && !isMonthly(template)
                            ? Boolean(template.activeDaysMask & (1 << index))
                            : true
                      }
                    />
                    {day}
                  </label>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {([["Setiap hari", 127], ["Senin–Jumat", 31], ["Akhir pekan", 96]] as const).map(([label, mask]) => (
                  <button key={label} type="button" onClick={() => chooseDays(mask)} className="secondary !min-h-10 !rounded-xl !px-1 !py-1 text-xs">
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
        </fieldset>
        {periodEnd && (
          <label className="tile press relative flex cursor-pointer items-start gap-3 p-4">
            <input
              type="checkbox"
              name="applyToCycle"
              defaultChecked
              aria-describedby={applyHint}
              className="choice-input peer"
            />
            <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-line/30 text-transparent transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-canvas">
              <Icon name="check" strokeWidth={3} className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-sm font-medium">
                {template ? "Terapkan perubahan ke periode jatah ini" : "Tambahkan juga ke periode jatah ini"}
              </span>
              <span id={applyHint} className="mt-1 block text-xs leading-5 text-muted">
                {template
                  ? `Target yang belum dicentang mulai hari ini sampai ${periodEnd} ikut diperbarui. Yang sudah dicentang tidak berubah.`
                  : `Target dibuat mulai hari ini sampai ${periodEnd}, jadi langsung disisihkan dari jatah aman.`}
              </span>
            </span>
          </label>
        )}
        <Feedback />
        {draft.saved && <Feedback result={{ status: "success", message: draft.saved }} />}
        <div className="grid" data-tour={template ? undefined : "rutin-simpan"}>
          <SubmitButton>
            {template ? "Simpan perubahan" : "Tambah pengeluaran rutin"}
          </SubmitButton>
        </div>
      </ActionForm>
      {template && (
        <ActionForm
          serverAction={archiveTemplateAction}
          className="mt-5 grid gap-3 border-t border-line/10 pt-4"
        >
          <input type="hidden" name="id" value={template.id} />
          <SubmitButton secondary>Arsipkan pengeluaran</SubmitButton>
          <Feedback />
        </ActionForm>
      )}
    </div>
  );
}
