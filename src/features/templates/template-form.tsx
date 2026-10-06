"use client";
import { useId } from "react";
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
export function TemplateForm({ template }: { template?: TemplateView }) {
  const daysHint = useId();
  return (
    <div className="glass p-6">
      <ActionForm serverAction={saveTemplateAction} validate={validateTemplate} className="space-y-5">
        {template && <input type="hidden" name="id" value={template.id} />}
        <Field
          label="Nama pengeluaran"
          name="name"
          required
          maxLength={100}
          defaultValue={template?.name}
          placeholder="Contoh: Sarapan"
        />
        <div className="grid gap-5">
          <MoneyField
            label="Anggaran per hari (Rp)"
            placeholder="20.000"
            name="plannedAmount"
            required
            min={0}
            defaultValue={template?.plannedAmount}
            hint="Untuk satu hari yang dipilih. Contoh: Rp15.000 untuk sarapan setiap Senin–Jumat."
          />
        </div>
        <fieldset aria-describedby={daysHint}>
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
                    template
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
        <SubmitButton>
          {template ? "Simpan perubahan" : "Tambah pengeluaran rutin"}
        </SubmitButton>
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
