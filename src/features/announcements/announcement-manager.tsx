"use client";
import { useId, useState } from "react";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Feedback, Field, SubmitButton } from "@/components/ui/form-controls";
import { Icon } from "@/components/ui/icon";
import { MAX_ANNOUNCEMENT_LENGTH, type AnnouncementStatus } from "@/domain/announcements";
import { ManagedItem } from "@/features/admin/managed-item";
import { AnnouncementBar } from "./announcement-bar";
import { deleteAnnouncementAction, publishAnnouncementAction, saveAnnouncementAction } from "./actions";
import { announcementSchema } from "./schema";

export interface ManagedAnnouncement {
  id: string;
  text: string;
  urgent: boolean;
  published: boolean;
  status: AnnouncementStatus;
  /** Format datetime-local dalam WIB. */
  startsAt: string;
  endsAt: string;
  period: string;
}

const validate = (data: FormData) => announcementSchema.safeParse(Object.fromEntries(data)).success;
const tones = [["info", "Info biasa", "megaphone"], ["penting", "Penting", "alert"]] as const;

function Fields({ item, startsAt, endsAt, onCancel }: {
  item?: ManagedAnnouncement; startsAt: string; endsAt: string; onCancel?: () => void;
}) {
  const id = useId();
  const { pending } = useActionForm();
  const [text, setText] = useState(item?.text ?? "");
  const [urgent, setUrgent] = useState(item?.urgent ?? false);
  const [from, setFrom] = useState(startsAt);
  const [until, setUntil] = useState(endsAt);
  return (
    <fieldset disabled={pending} className="min-w-0 space-y-5">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="space-y-2">
        <label htmlFor={id} className="block text-sm font-medium">Isi pengumuman</label>
        <textarea id={id} name="text" required minLength={5} maxLength={MAX_ANNOUNCEMENT_LENGTH} rows={4}
          className="field min-h-28 resize-y" value={text} onChange={(event) => setText(event.target.value)}
          placeholder="Mohon maaf, akan ada pemeliharaan pada 1–2 Januari." aria-describedby={`${id}-length`} />
        <p id={`${id}-length`} className="text-right text-xs tabular-nums text-muted">{text.length}/{MAX_ANNOUNCEMENT_LENGTH} karakter</p>
      </div>
      <div role="group" aria-label="Jenis pengumuman" className="grid grid-cols-2 gap-3">
        <input type="hidden" name="tone" value={urgent ? "penting" : "info"} />
        {tones.map(([value, label, icon]) => (
          <button key={value} type="button" aria-pressed={urgent === (value === "penting")} onClick={() => setUrgent(value === "penting")}
            className="tile choice flex min-h-12 items-center justify-center gap-2 px-2 text-sm font-medium">
            <Icon name={icon} className="h-4 w-4 shrink-0" />{label}
          </button>
        ))}
      </div>
      <Field label="Mulai tampil (WIB)" name="startsAt" type="datetime-local" required value={from} onChange={(event) => setFrom(event.target.value)} />
      <Field label="Berakhir (WIB)" name="endsAt" type="datetime-local" required min={from} value={until} onChange={(event) => setUntil(event.target.value)}
        hint={until && from && until <= from ? "Waktu berakhir harus setelah waktu mulai." : "Setelah waktu ini, pengumuman hilang sendiri."} />
      {text.trim() && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Pratinjau</p>
          <AnnouncementBar preview items={[{ key: "pratinjau", text, urgent }]} />
        </div>
      )}
      <Feedback />
      <div className={`grid gap-3 ${onCancel ? "grid-cols-2" : ""}`}>
        {onCancel && <button type="button" onClick={onCancel} className="secondary">Batal</button>}
        <SubmitButton>{item ? "Simpan" : "Simpan pengumuman"}</SubmitButton>
      </div>
    </fieldset>
  );
}

function Card({ item }: { item: ManagedAnnouncement }) {
  return (
    <ManagedItem id={item.id} noun="pengumuman" status={item.status} published={item.published} badge={item.urgent ? "Penting" : undefined}
      publishAction={publishAnnouncementAction} deleteAction={deleteAnnouncementAction}
      editor={(close) => (
        <ActionForm serverAction={saveAnnouncementAction} validate={validate} onSuccess={close}>
          <Fields item={item} startsAt={item.startsAt} endsAt={item.endsAt} onCancel={close} />
        </ActionForm>
      )}>
      <p className="break-words text-sm leading-6">{item.text}</p>
      <p className="text-xs leading-5 text-muted">{item.period}</p>
    </ManagedItem>
  );
}

export function AnnouncementManager({ items, startsAt, endsAt }: { items: ManagedAnnouncement[]; startsAt: string; endsAt: string }) {
  const [generation, setGeneration] = useState(0);
  return (
    <>
      <section aria-label="Tulis pengumuman">
        <h2 className="section-title mb-3">Tulis pengumuman</h2>
        <div className="glass p-5">
          <ActionForm key={generation} serverAction={saveAnnouncementAction} validate={validate} onSuccess={() => setGeneration((value) => value + 1)}>
            <Fields startsAt={startsAt} endsAt={endsAt} />
          </ActionForm>
        </div>
        {generation > 0 && <p role="status" className="mt-3 rounded-xl bg-accent/10 px-3 py-2 text-sm text-accent">Pengumuman disimpan.</p>}
      </section>
      <section aria-label="Daftar pengumuman">
        <h2 className="section-title mb-3">Daftar pengumuman</h2>
        {items.length
          ? <ul className="space-y-4">{items.map((item) => <Card key={item.id} item={item} />)}</ul>
          : <p className="glass p-5 text-sm leading-6 text-muted">Belum ada pengumuman.</p>}
      </section>
    </>
  );
}
