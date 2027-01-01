"use client";
import { useId, useState, useTransition } from "react";
import { KikiMoodIcon } from "@/components/mascot/kiki-head";
import { ActionForm } from "@/components/ui/action-form";
import { Feedback, Field, SubmitButton } from "@/components/ui/form-controls";
import { Icon } from "@/components/ui/icon";
import { broadcastPages, MAX_BROADCAST_BODY, MAX_BROADCAST_TITLE, type BroadcastPage } from "@/domain/broadcast";
import { withYear, type MessageTemplate } from "@/domain/message-templates";
import { TemplatePicker } from "@/features/admin/template-picker";
import { todayKey } from "@/lib/calendar";
import { isKikiMood, kikiMoods, type KikiMood } from "@/domain/kiki-mood";
import { initialResult } from "@/lib/action-result";
import { resumeBroadcastAction, sendBroadcastAction } from "./actions";
import { broadcastSchema } from "./schema";

export interface SentBroadcast {
  id: string; title: string; body: string; mood: string; sentAt: string; pageLabel: string;
  devices: number; accepted: number; waiting: number;
}
export interface Audience {
  devices: number; users: number;
  people: { id: string; name: string | null; email: string; devices: number }[];
}
const empty = { title: "", body: "", page: "/beranda" as BroadcastPage, mood: "happy" as KikiMood };

function Recipients({ people, users }: Pick<Audience, "people" | "users">) {
  return (
    <details className="group">
      <summary className="secondary w-full cursor-pointer list-none">
        <Icon name="user" className="h-4 w-4 text-accent" />
        <span className="flex-1 text-left">Lihat penerima</span>
        <Icon name="down" className="h-4 w-4 text-muted transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <ul className="glass mt-3 max-h-96 overflow-y-auto px-4 py-1">
        {people.map((person) => (
          <li key={person.id} className="flex items-center gap-3 border-b border-line/10 py-3 last:border-0">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{person.name ?? "Tanpa nama"}</span>
              <span className="mt-0.5 block break-all text-xs leading-5 text-muted">{person.email}</span>
            </span>
            <span className="shrink-0 text-xs tabular-nums text-muted">{person.devices} perangkat</span>
          </li>
        ))}
      </ul>
      {users > people.length && <p className="mt-2 text-xs leading-5 text-muted">Menampilkan {people.length} dari {users} pengguna.</p>}
    </details>
  );
}

function Composer({ audience, ready }: { audience: Audience; ready: boolean }) {
  const id = useId();
  const [draft, setDraft] = useState(empty);
  const [template, setTemplate] = useState<string | null>(null);
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());
  const [asking, setAsking] = useState(false);
  const [result, setResult] = useState(initialResult);
  const [pending, start] = useTransition();
  const change = (part: Partial<typeof empty>) => { setDraft((value) => ({ ...value, ...part })); setAsking(false); };
  const pick = ({ id, push, page, mood }: MessageTemplate) => {
    setTemplate(id);
    setResult(initialResult);
    change({ title: withYear(push.title, todayKey()), body: push.body, page, mood });
  };
  const checked = broadcastSchema.safeParse({ ...draft, requestKey, intent: "kirim" });
  const valid = checked.success, unfilled = checked.error?.issues.find(({ message }) => message.includes("kurung siku"))?.message;

  function send(intent: "uji" | "kirim") {
    start(async () => {
      const form = new FormData();
      for (const [key, value] of Object.entries({ ...draft, requestKey, intent })) form.set(key, value);
      try {
        const next = await sendBroadcastAction(initialResult, form);
        setResult(next);
        if (intent === "kirim" && next.status === "success") {
          setDraft(empty);
          setTemplate(null);
          setRequestKey(crypto.randomUUID());
        }
      } catch {
        // Kunci permintaan tetap sama, jadi mengirim ulang tidak membuat notifikasi ganda.
        setResult({ status: "error", message: "Koneksi terputus. Periksa riwayat di bawah sebelum mengirim lagi." });
      }
      setAsking(false);
    });
  }

  return (
    <fieldset disabled={pending} className="glass min-w-0 space-y-5 p-5">
      <TemplatePicker selected={template} onPick={pick} />
      <Field label="Judul" value={draft.title} maxLength={MAX_BROADCAST_TITLE} placeholder="Fitur baru di Jatahin"
        onChange={(event) => change({ title: event.target.value })} />
      <div className="space-y-2">
        <label htmlFor={id} className="block text-sm font-medium">Isi notifikasi</label>
        <textarea id={id} rows={3} maxLength={MAX_BROADCAST_BODY} className="field min-h-24 resize-y" value={draft.body}
          onChange={(event) => change({ body: event.target.value })} aria-describedby={`${id}-length`}
          placeholder="Sekarang kamu bisa menabung bersama teman." />
        <p id={`${id}-length`} className="text-right text-xs tabular-nums text-muted">{draft.body.length}/{MAX_BROADCAST_BODY} karakter</p>
      </div>
      <div role="group" aria-label="Halaman tujuan" className="space-y-2">
        <p className="text-sm font-medium">Saat diketuk, buka</p>
        <div className="grid grid-cols-2 gap-2.5">
          {broadcastPages.map(({ path, label }) => (
            <button key={path} type="button" aria-pressed={draft.page === path} onClick={() => change({ page: path })}
              className="tile choice min-h-11 text-sm font-medium">{label}</button>
          ))}
        </div>
      </div>
      <div role="group" aria-label="Ekspresi Kiki" className="space-y-2">
        <p className="text-sm font-medium">Ekspresi Kiki</p>
        <div className="grid grid-cols-3 gap-2 min-[360px]:grid-cols-4">
          {kikiMoods.map(({ id: mood, label }) => (
            <button key={mood} type="button" aria-pressed={draft.mood === mood} onClick={() => change({ mood })}
              className="tile choice flex flex-col items-center gap-1 !rounded-xl px-1 py-2 text-[0.6875rem] font-medium">
              <KikiMoodIcon mood={mood} size={40} />{label}
            </button>
          ))}
        </div>
        <p className="text-xs leading-5 text-muted">Tampil sebagai gambar di Android dan komputer. iPhone selalu memakai ikon Jatahin.</p>
      </div>
      {(draft.title.trim() || draft.body.trim()) && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Pratinjau</p>
          <div className="kiki-card !gap-3 !p-4">
            <KikiMoodIcon mood={draft.mood} size={52} className="shrink-0" />
            <div className="min-w-0 break-words text-sm">
              <p className="font-semibold">{draft.title || "Judul"}</p>
              <p className="mt-0.5 leading-6 text-muted">{draft.body || "Isi notifikasi"}</p>
            </div>
          </div>
        </div>
      )}
      {unfilled && <p role="status" className="rounded-xl bg-amber/10 px-3 py-2 text-xs leading-5 text-amber">{unfilled}</p>}
      <Feedback result={result} />
      {asking ? (
        <div className="space-y-3 rounded-2xl bg-amber/10 p-3">
          <p role="alert" className="text-xs leading-5">
            Kirim ke {audience.users} pengguna ({audience.devices} perangkat)? Notifikasi yang sudah terkirim tidak bisa ditarik.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => send("kirim")} className="primary !min-h-11 !rounded-xl text-xs">{pending ? "Mengirim…" : "Ya, kirim"}</button>
            <button type="button" onClick={() => setAsking(false)} className="secondary !min-h-11 !rounded-xl text-xs">Batal</button>
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          <button type="button" className="primary" disabled={!ready || !valid || pending || audience.devices === 0}
            onClick={() => { setResult(initialResult); setAsking(true); }}>Kirim ke semua</button>
          <button type="button" className="secondary" disabled={!ready || !valid || pending} onClick={() => send("uji")}>
            {pending ? "Mengirim…" : "Coba ke perangkatku dulu"}
          </button>
        </div>
      )}
    </fieldset>
  );
}

export function BroadcastManager({ audience, ready, items }: {
  audience: Audience; ready: boolean; items: SentBroadcast[];
}) {
  return (
    <>
      <section aria-label="Penerima" className="hero-card">
        <p className="text-sm font-medium text-hero-muted">Pengingat Kiki aktif</p>
        <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">{audience.users} <span className="text-base font-medium tracking-normal text-hero-muted">pengguna</span></p>
        <p className="mt-1 text-xs leading-5 text-hero-muted">{audience.devices} perangkat akan menerima notifikasi.</p>
      </section>
      {audience.people.length > 0 && <Recipients people={audience.people} users={audience.users} />}
      {!ready && <p role="status" className="rounded-2xl bg-amber/10 px-4 py-3 text-xs leading-5 text-amber">Layanan notifikasi belum dikonfigurasi di server.</p>}
      <section aria-label="Tulis notifikasi">
        <h2 className="section-title mb-3">Tulis notifikasi</h2>
        <Composer audience={audience} ready={ready} />
      </section>
      <section aria-label="Riwayat notifikasi">
        <h2 className="section-title mb-3">Terkirim 30 hari terakhir</h2>
        {items.length ? (
          <ul className="space-y-4">
            {items.map((item) => (
              <li key={item.id} className="glass space-y-3 p-5">
                <div className="flex items-start gap-3">
                  <KikiMoodIcon mood={isKikiMood(item.mood) ? item.mood : "ready"} size={44} className="shrink-0" />
                  <div className="min-w-0 break-words text-sm">
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-0.5 leading-6 text-muted">{item.body}</p>
                  </div>
                </div>
                <p className="text-xs leading-5 text-muted">
                  {item.sentAt} · membuka {item.pageLabel}<br />
                  Diterima {item.accepted} dari {item.devices} perangkat
                </p>
                {item.waiting > 0 && (
                  <ActionForm serverAction={resumeBroadcastAction} className="grid gap-2">
                    <input type="hidden" name="id" value={item.id} />
                    <SubmitButton secondary>Lanjutkan ke {item.waiting} perangkat</SubmitButton>
                    <Feedback />
                  </ActionForm>
                )}
              </li>
            ))}
          </ul>
        ) : <p className="glass p-5 text-sm leading-6 text-muted">Belum ada notifikasi yang dikirim.</p>}
      </section>
    </>
  );
}
