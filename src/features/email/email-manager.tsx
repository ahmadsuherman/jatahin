"use client";
import { useId, useMemo, useRef, useState, useTransition } from "react";
import { KikiMoodIcon } from "@/components/mascot/kiki-head";
import { ActionForm } from "@/components/ui/action-form";
import { Feedback, Field, SubmitButton } from "@/components/ui/form-controls";
import { Icon } from "@/components/ui/icon";
import { emailAudiences, type EmailAudience, type EmailGroup } from "@/domain/email-audience";
import { renderEmail } from "@/domain/email-layout";
import type { KikiMood } from "@/domain/kiki-mood";
import { messageTemplate, personalize, withYear, type MessageTemplate } from "@/domain/message-templates";
import { TemplatePicker } from "@/features/admin/template-picker";
import { initialResult } from "@/lib/action-result";
import { todayKey } from "@/lib/calendar";
import { resumeEmailAction, sendEmailAction } from "./actions";
import { emailSchema, MAX_EMAIL_BODY, MAX_EMAIL_LINE } from "./schema";

export interface SentEmail {
  id: string; subject: string; mood: KikiMood; audience: string; sentAt: string;
  recipients: number; sent: number; waiting: number;
}
export interface EmailPerson { id: string; name: string | null; email: string }

function draftOf({ id, email }: MessageTemplate) {
  const today = todayKey();
  return { template: id, subject: withYear(email.subject, today), heading: withYear(email.heading, today), body: withYear(email.body, today) };
}

function Preview({ draft, name }: { draft: ReturnType<typeof draftOf>; name: string | null }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(900);
  // Selama panel tertutup tingginya 0, jadi diukur lagi setiap kali dibuka.
  const measure = () => setHeight(frame.current?.contentDocument?.body?.scrollHeight || 900);
  const html = useMemo(() => {
    const text = (value: string) => personalize(value, name);
    return renderEmail({
      template: draft.template, subject: text(draft.subject), heading: text(draft.heading), body: text(draft.body),
      image: (file) => `/icons/${file}.png`,
      links: { button: "#", home: "#", guide: "#", contact: "#", privacy: "#", unsubscribe: "#" },
    }).html;
  }, [draft, name]);
  return (
    <details className="fold" onToggle={measure}>
      <summary><span className="flex items-center gap-2.5"><Icon name="eye" className="h-5 w-5 text-accent" />Lihat pratinjau email</span><Icon name="down" className="fold-mark" /></summary>
      <div className="px-3 pb-3">
        <p className="break-words px-1 pb-3 text-xs leading-5 text-muted">Subjek: <span className="font-medium text-ink">{personalize(draft.subject, name)}</span></p>
        {/* Tanpa izin skrip, dan tautannya tidak bisa diklik dari pratinjau. */}
        <iframe ref={frame} title="Pratinjau email" srcDoc={html} sandbox="allow-same-origin" tabIndex={-1} scrolling="no"
          onLoad={measure}
          className="pointer-events-none w-full rounded-xl border border-line/10" style={{ height }} />
      </div>
    </details>
  );
}

function Composer({ counts, person, group, ready, adminName }: {
  counts: Record<EmailGroup, number>; person: EmailPerson | null; group: EmailGroup; ready: boolean; adminName: string | null;
}) {
  const id = useId();
  const [draft, setDraft] = useState(() => draftOf(messageTemplate("kangen")!));
  const [audience, setAudience] = useState<EmailAudience>(person ? "satu" : group);
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());
  const [asking, setAsking] = useState(false);
  const [result, setResult] = useState(initialResult);
  const [pending, start] = useTransition();
  const change = (part: Partial<typeof draft>) => { setDraft((value) => ({ ...value, ...part })); setAsking(false); };
  const fields = { ...draft, requestKey, audience, ...(audience === "satu" && person && { userId: person.id }) };
  const checked = emailSchema.safeParse({ ...fields, intent: "kirim" });
  const problem = checked.error?.issues[0]?.message;
  const count = audience === "satu" ? 1 : counts[audience];
  const target = audience === "satu" ? person?.email : `${count} pengguna`;

  function send(intent: "uji" | "kirim") {
    start(async () => {
      const form = new FormData();
      for (const [key, value] of Object.entries({ ...fields, intent })) form.set(key, value);
      try {
        const next = await sendEmailAction(initialResult, form);
        setResult(next);
        if (intent === "kirim" && next.status === "success") setRequestKey(crypto.randomUUID());
      } catch {
        // Kunci permintaan tetap sama, jadi mengirim ulang tidak membuat email ganda.
        setResult({ status: "error", message: "Koneksi terputus. Periksa riwayat di bawah sebelum mengirim lagi." });
      }
      setAsking(false);
    });
  }

  return (
    <fieldset disabled={pending} className="min-w-0 space-y-6">
      <div role="group" aria-label="Penerima" className="space-y-3">
        <h2 className="section-title">Penerima</h2>
        {person && (
          <button type="button" aria-pressed={audience === "satu"} onClick={() => { setAudience("satu"); setAsking(false); }} className="tile choice w-full p-4 text-left">
            <span className="block truncate text-sm font-semibold">{person.name ?? "Tanpa nama"}</span>
            <span className="mt-0.5 block truncate text-xs opacity-80">{person.email}</span>
          </button>
        )}
        <div className="grid grid-cols-2 gap-3">
          {emailAudiences.map((option) => (
            <button key={option.id} type="button" aria-pressed={audience === option.id} disabled={counts[option.id] === 0}
              onClick={() => { setAudience(option.id); setAsking(false); }}
              className={`tile choice flex min-h-12 items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm font-medium ${option.id === "semua" ? "col-span-2" : ""}`}>
              {option.label}<span className="text-xs tabular-nums opacity-75">{counts[option.id]}</span>
            </button>
          ))}
        </div>
        <p className="text-xs leading-5 text-muted">Akun nonaktif dan yang berhenti menerima email tidak ikut dihitung.</p>
      </div>
      <div className="space-y-3">
        <h2 className="section-title">Tulis email</h2>
        <div className="glass min-w-0 space-y-5 p-5">
          <TemplatePicker selected={draft.template} onPick={(template) => { setResult(initialResult); change(draftOf(template)); }} />
          <Field label="Subjek" value={draft.subject} maxLength={MAX_EMAIL_LINE} onChange={(event) => change({ subject: event.target.value })} />
          <Field label="Judul di dalam email" value={draft.heading} maxLength={MAX_EMAIL_LINE} onChange={(event) => change({ heading: event.target.value })} />
          <div className="space-y-2">
            <label htmlFor={id} className="block text-sm font-medium">Isi email</label>
            <textarea id={id} rows={8} maxLength={MAX_EMAIL_BODY} className="field min-h-48 resize-y" value={draft.body}
              onChange={(event) => change({ body: event.target.value })} aria-describedby={`${id}-hint`} />
            <p id={`${id}-hint`} className="flex justify-between gap-3 text-xs leading-5 text-muted">
              <span>{"{nama}"} menjadi nama depan penerima.</span><span className="shrink-0 tabular-nums">{draft.body.length}/{MAX_EMAIL_BODY}</span>
            </p>
          </div>
          <Preview draft={draft} name={audience === "satu" && person ? person.name : adminName} />
          {problem && <p role="status" className="rounded-xl bg-amber/10 px-3 py-2 text-xs leading-5 text-amber">{problem}</p>}
          <Feedback result={result} />
          {asking ? (
            <div className="space-y-3 rounded-2xl bg-amber/10 p-3">
              <p role="alert" className="break-words text-xs leading-5">Kirim ke {target}? Email yang sudah terkirim tidak bisa ditarik.</p>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => send("kirim")} className="primary !min-h-11 !rounded-xl text-xs">{pending ? "Mengirim…" : "Ya, kirim"}</button>
                <button type="button" onClick={() => setAsking(false)} className="secondary !min-h-11 !rounded-xl text-xs">Batal</button>
              </div>
            </div>
          ) : (
            <div className="grid gap-3">
              <button type="button" className="primary" disabled={!ready || !checked.success || pending || count === 0}
                onClick={() => { setResult(initialResult); setAsking(true); }}>{audience === "satu" ? "Kirim email" : `Kirim ke ${count} pengguna`}</button>
              <button type="button" className="secondary" disabled={!ready || !checked.success || pending} onClick={() => send("uji")}>
                {pending ? "Mengirim…" : "Coba ke emailku dulu"}
              </button>
            </div>
          )}
        </div>
      </div>
    </fieldset>
  );
}

export function EmailManager({ items, ready, ...composer }: {
  counts: Record<EmailGroup, number>; person: EmailPerson | null; group: EmailGroup; ready: boolean; adminName: string | null; items: SentEmail[];
}) {
  return (
    <>
      {!ready && <p role="status" className="rounded-2xl bg-amber/10 px-4 py-3 text-xs leading-5 text-amber">Server email belum dikonfigurasi. Kamu bisa menulis dan melihat pratinjau dulu, lalu isi SMTP_HOST, SMTP_USER, dan SMTP_PASSWORD di server untuk mengirim.</p>}
      <Composer ready={ready} {...composer} />
      <section aria-label="Riwayat email">
        <h2 className="section-title mb-3">Terkirim 90 hari terakhir</h2>
        {items.length ? (
          <ul className="space-y-4">
            {items.map((item) => (
              <li key={item.id} className="glass space-y-3 p-5">
                <div className="flex items-start gap-3">
                  <KikiMoodIcon mood={item.mood} size={44} className="shrink-0" />
                  <div className="min-w-0 break-words text-sm">
                    <p className="font-semibold">{item.subject}</p>
                    <p className="mt-0.5 leading-6 text-muted">{item.audience}</p>
                  </div>
                </div>
                <p className="text-xs leading-5 text-muted">{item.sentAt}<br />Terkirim {item.sent} dari {item.recipients} email</p>
                {item.waiting > 0 && (
                  <ActionForm serverAction={resumeEmailAction} className="grid gap-2">
                    <input type="hidden" name="id" value={item.id} />
                    <SubmitButton secondary>Lanjutkan ke {item.waiting} penerima</SubmitButton>
                    <Feedback />
                  </ActionForm>
                )}
              </li>
            ))}
          </ul>
        ) : <p className="glass p-5 text-sm leading-6 text-muted">Belum ada email yang dikirim.</p>}
      </section>
    </>
  );
}
