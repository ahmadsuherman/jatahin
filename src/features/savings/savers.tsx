"use client";
import { useState, useTransition } from "react";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Feedback } from "@/components/ui/form-controls";
import { Icon } from "@/components/ui/icon";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { INVITE_DAYS, MAX_SAVERS } from "@/domain/savings";
import { initialResult } from "@/lib/action-result";
import { cancelInviteAction, createInviteAction, removeMemberAction } from "./actions";

interface Person { id: string; name: string; owner: boolean; me: boolean; contributed: number }

function RemoveSubmit({ children }: { children: string }) {
  const { pending } = useActionForm();
  return <button type="submit" disabled={pending} className="secondary danger-key !min-h-10 !rounded-xl text-xs">{pending ? "Memproses…" : children}</button>;
}

/** Keluar sendiri atau mengeluarkan orang lain, dengan konfirmasi. */
function RemoveMember({ goalId, person, onCancel }: { goalId: string; person: Person; onCancel: () => void }) {
  return (
    <ActionForm serverAction={removeMemberAction} className="w-full space-y-3 rounded-2xl bg-danger/10 p-3">
      <input type="hidden" name="goalId" value={goalId} />
      <input type="hidden" name="memberId" value={person.id} />
      <p role="alert" className="text-xs leading-5">
        {person.me
          ? "Keluar dari tabungan ini? Setoranmu tetap tercatat di sini. Jika uangmu dikembalikan, catat penarikannya dulu sebelum keluar."
          : `Keluarkan ${person.name}? Setorannya tetap dihitung di tabungan ini. Jika uangnya dikembalikan, minta mereka mencatat penarikannya dulu.`}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <RemoveSubmit>{person.me ? "Ya, keluar" : "Ya, keluarkan"}</RemoveSubmit>
        <button type="button" onClick={onCancel} className="secondary !min-h-10 !rounded-xl text-xs">Batal</button>
      </div>
      <Feedback />
    </ActionForm>
  );
}

function Invite({ goalId, goalName, inviteUntil }: { goalId: string; goalName: string; inviteUntil: string | null }) {
  const [link, setLink] = useState("");
  const [result, setResult] = useState(initialResult);
  const [pending, start] = useTransition();
  const run = (task: () => Promise<void>) => start(async () => {
    try { await task(); }
    catch { setResult({ status: "error", message: "Koneksi terputus. Coba lagi sebentar." }); }
  });
  const create = () => run(async () => {
    const { token, ...next } = await createInviteAction({ goalId });
    setResult(next);
    if (token) setLink(`${window.location.origin}/undangan/${token}`);
  });
  const cancel = () => run(async () => {
    const next = await cancelInviteAction({ goalId });
    setResult(next);
    if (next.status === "success") setLink("");
  });
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setResult({ status: "success", message: "Tautan disalin." });
    } catch { setResult({ status: "error", message: "Belum bisa menyalin. Tekan lama tautannya untuk menyalin." }); }
  }
  async function share() {
    if (!navigator.share) return copy();
    // Menutup lembar berbagi bukan kesalahan.
    try { await navigator.share({ title: "Menabung bersama di Jatahin", text: `Yuk, menabung bersama untuk ${goalName} di Jatahin.`, url: link }); } catch {}
  }
  // Setelah undangan dipakai, server tidak lagi menandainya terbuka.
  const shown = inviteUntil ? link : "";
  return (
    <div className="space-y-3">
      {shown ? (
        <>
          <input readOnly value={shown} aria-label="Tautan undangan" onFocus={(event) => event.currentTarget.select()} className="field text-xs" />
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => void share()} className="primary !min-h-11 !rounded-xl text-xs">Kirim</button>
            <button type="button" onClick={() => void copy()} className="secondary !min-h-11 !rounded-xl text-xs">Salin</button>
          </div>
        </>
      ) : (
        <button type="button" disabled={pending} onClick={create} className="secondary w-full">
          <Icon name="plus" className="h-4 w-4" />
          {pending ? "Menyiapkan…" : inviteUntil ? "Buat tautan baru" : "Undang teman"}
        </button>
      )}
      <p className="text-xs leading-5 text-muted">
        {inviteUntil
          ? `Ada undangan yang belum dipakai, berlaku sampai ${inviteUntil}. Hanya untuk satu orang${shown ? "." : "; tautan baru menggantikannya."}`
          : `Kirim tautan ke satu orang. Berlaku ${INVITE_DAYS} hari dan hanya bisa dipakai sekali.`}
      </p>
      {inviteUntil && <button type="button" disabled={pending} onClick={cancel} className="secondary !min-h-10 !rounded-xl text-xs text-danger">Batalkan undangan</button>}
      <Feedback result={result} />
    </div>
  );
}

export function Savers({ goalId, goalName, owner, archived, people, leftover, inviteUntil }: {
  goalId: string; goalName: string; owner: boolean; archived: boolean; people: Person[]; leftover: number; inviteUntil: string | null;
}) {
  const [asking, setAsking] = useState<string | null>(null);
  const shared = people.length > 1;
  const me = people.find((person) => person.me);
  return (
    <section aria-labelledby="savers-title" className="glass space-y-4 p-5">
      <div>
        <h2 id="savers-title" className="section-title">Menabung bersama</h2>
        <p className="mt-1 text-xs leading-5 text-muted">
          {shared
            ? "Sisa target dibagi rata setiap hari. Setoranmu hanya mengurangi jatahmu sendiri."
            : "Ajak teman, pasangan, atau keluarga mengumpulkan target ini."}
        </p>
      </div>
      {shared && (
        <ul>
          {people.map((person) => (
            <li key={person.id} className="flex flex-wrap items-center gap-3 border-b border-line/10 py-3 first:pt-0 last:border-0 last:pb-0">
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 font-semibold text-accent">
                {person.name[0]?.toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{person.me ? "Kamu" : person.name}</span>
                <span className="mt-0.5 block text-xs text-muted tabular-nums">
                  {person.owner && "Pemilik · "}<BudgetAmount amount={person.contributed} /> terkumpul
                </span>
              </span>
              {owner && !person.owner && asking !== person.id && (
                <button type="button" onClick={() => setAsking(person.id)} aria-label={`Keluarkan ${person.name}`} className="secondary !min-h-9 shrink-0 !rounded-xl !px-3 !py-1 text-xs text-danger">Keluarkan</button>
              )}
              {asking === person.id && !person.me && <RemoveMember goalId={goalId} person={person} onCancel={() => setAsking(null)} />}
            </li>
          ))}
        </ul>
      )}
      {leftover > 0 && <p className="text-xs leading-5 text-muted">Dari anggota yang sudah keluar: <BudgetAmount amount={leftover} /></p>}
      {owner && !archived && (people.length < MAX_SAVERS
        ? <Invite goalId={goalId} goalName={goalName} inviteUntil={inviteUntil} />
        : <p className="text-xs leading-5 text-muted">Sudah {MAX_SAVERS} orang, jumlah paling banyak untuk satu tabungan.</p>)}
      {me && !owner && (asking === me.id
        ? <RemoveMember goalId={goalId} person={me} onCancel={() => setAsking(null)} />
        : <button type="button" onClick={() => setAsking(me.id)} className="secondary w-full text-danger">Keluar dari tabungan ini</button>)}
    </section>
  );
}
