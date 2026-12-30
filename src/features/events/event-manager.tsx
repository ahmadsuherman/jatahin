"use client";
import { useId, useState } from "react";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Feedback, Field, SubmitButton } from "@/components/ui/form-controls";
import { Icon } from "@/components/ui/icon";
import type { AnnouncementStatus } from "@/domain/announcements";
import { describeEvent, eventScenes, MAX_GREETING_LENGTH, type EventScene } from "@/domain/events";
import { ManagedItem } from "@/features/admin/managed-item";
import { deleteEventAction, publishEventAction, saveEventAction } from "./actions";
import { EventPreview } from "./event-backdrop";
import { eventSchema } from "./schema";

export interface ManagedEvent {
  id: string;
  scene: EventScene;
  greeting: string;
  /** Ucapan dengan angka tahun yang sudah terisi. */
  shown: string;
  startsOn: string;
  endsOn: string;
  yearly: boolean;
  published: boolean;
  status: AnnouncementStatus;
  period: string;
}
type Draft = Pick<ManagedEvent, "scene" | "greeting" | "startsOn" | "endsOn" | "yearly"> & { id?: string };

const validate = (data: FormData) => eventSchema.safeParse(Object.fromEntries(data)).success;

function Fields({ draft, onCancel }: { draft: Draft; onCancel?: () => void }) {
  const id = useId();
  const { pending } = useActionForm();
  const [scene, setScene] = useState(draft.scene);
  const [greeting, setGreeting] = useState(draft.greeting);
  const [from, setFrom] = useState(draft.startsOn);
  const [until, setUntil] = useState(draft.endsOn);
  const [yearly, setYearly] = useState(draft.yearly);
  return (
    <fieldset disabled={pending} className="min-w-0 space-y-5">
      {draft.id && <input type="hidden" name="id" value={draft.id} />}
      <input type="hidden" name="scene" value={scene} />
      <input type="hidden" name="yearly" value={String(yearly)} />
      <div role="group" aria-labelledby={`${id}-scene`}>
        <p id={`${id}-scene`} className="mb-2 text-sm font-medium">Gambar</p>
        <div className="grid grid-cols-2 gap-2.5">
          {eventScenes.map((option) => (
            <button key={option.id} type="button" aria-pressed={scene === option.id} onClick={() => setScene(option.id)}
              className="tile choice min-h-11 px-2 text-xs font-medium">
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <Field label="Ucapan" name="greeting" required minLength={3} maxLength={MAX_GREETING_LENGTH} value={greeting}
        onChange={(event) => setGreeting(event.target.value)} placeholder="Selamat Tahun Baru {tahun}"
        hint="Tulis {tahun} untuk angka tahun, atau {ke} untuk usia kemerdekaan. Angkanya terisi sendiri." />
      <Field label="Mulai tampil" name="startsOn" type="date" required value={from} onChange={(event) => setFrom(event.target.value)} />
      <Field label="Hari terakhir" name="endsOn" type="date" required min={from} value={until} onChange={(event) => setUntil(event.target.value)}
        hint={from && until && until < from ? "Hari terakhir tidak boleh sebelum hari mulai." : "Masih tampil sampai hari ini berakhir, WIB."} />
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p id={`${id}-yearly`} className="text-sm font-semibold">Ulangi setiap tahun</p>
          <p id={`${id}-yearly-note`} className="mt-0.5 text-xs leading-5 text-muted">Untuk tanggal yang tetap. Matikan untuk Imlek, Ramadan, dan Idulfitri.</p>
        </div>
        <button type="button" role="switch" aria-checked={yearly} aria-labelledby={`${id}-yearly`} aria-describedby={`${id}-yearly-note`}
          onClick={() => setYearly(!yearly)} className="switch-key">
          <span aria-hidden="true">{yearly && <Icon name="check" strokeWidth={3} className="h-4 w-4 text-accent" />}</span>
        </button>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">Pratinjau</p>
        <EventPreview event={describeEvent(scene, greeting.trim() || "Ucapanmu tampil di sini", until || draft.endsOn)} />
      </div>
      <Feedback />
      <div className={`grid gap-3 ${onCancel ? "grid-cols-2" : ""}`}>
        {onCancel && <button type="button" onClick={onCancel} className="secondary">Batal</button>}
        <SubmitButton>{draft.id ? "Simpan" : "Simpan hiasan"}</SubmitButton>
      </div>
    </fieldset>
  );
}

export function EventManager({ items, startsOn, endsOn }: { items: ManagedEvent[]; startsOn: string; endsOn: string }) {
  const [generation, setGeneration] = useState(0);
  return (
    <>
      <section aria-label="Jadwal hiasan">
        <h2 className="section-title mb-3">Jadwal hiasan</h2>
        {items.length ? (
          <ul className="space-y-4">
            {items.map((item) => (
              <ManagedItem key={item.id} id={item.id} noun="hiasan" status={item.status} published={item.published}
                badge={item.yearly ? "Tiap tahun" : undefined} publishAction={publishEventAction} deleteAction={deleteEventAction}
                editor={(close) => (
                  <ActionForm serverAction={saveEventAction} validate={validate} onSuccess={close}><Fields draft={item} onCancel={close} /></ActionForm>
                )}>
                <div>
                  <p className="break-words text-sm font-semibold leading-6">{item.shown}</p>
                  <p className="text-xs leading-5 text-muted">{item.period}</p>
                </div>
              </ManagedItem>
            ))}
          </ul>
        ) : <p className="glass p-5 text-sm leading-6 text-muted">Belum ada hiasan.</p>}
      </section>
      <section aria-label="Tambah hiasan">
        <h2 className="section-title mb-3">Tambah hiasan</h2>
        <div className="glass p-5">
          <ActionForm key={generation} serverAction={saveEventAction} validate={validate} onSuccess={() => setGeneration((value) => value + 1)}>
            <Fields draft={{ scene: "perayaan", greeting: "", startsOn, endsOn, yearly: false }} />
          </ActionForm>
        </div>
        {generation > 0 && <p role="status" className="mt-3 rounded-xl bg-accent/10 px-3 py-2 text-sm text-accent">Hiasan disimpan.</p>}
      </section>
    </>
  );
}
