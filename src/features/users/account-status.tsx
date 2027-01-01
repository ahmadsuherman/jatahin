"use client";
import { useId, useState } from "react";
import { ActionForm } from "@/components/ui/action-form";
import { Feedback, SubmitButton } from "@/components/ui/form-controls";
import { deactivateUserAction, reactivateUserAction } from "./actions";
import { MAX_REASON, MIN_REASON, reasonPresets } from "./schema";

/** Menonaktifkan, memperbaiki alasan, atau mengaktifkan kembali satu akun. */
export function AccountStatus({ id, reason }: { id: string; reason: string | null }) {
  const field = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(reason ?? "");
  const closed = reason !== null;
  return (
    <section aria-label="Akses akun" className="space-y-4">
      <h2 className="section-title">Akses akun</h2>
      {closed && !open && (
        <ActionForm serverAction={reactivateUserAction} className="glass grid gap-3 p-5">
          <input type="hidden" name="id" value={id} />
          <div>
            <p className="text-sm font-semibold">Alasan yang dilihat pengguna</p>
            <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-muted">{reason}</p>
          </div>
          <SubmitButton>Aktifkan kembali</SubmitButton>
          <button type="button" className="secondary" onClick={() => { setText(reason); setOpen(true); }}>Ubah alasan</button>
          <Feedback />
        </ActionForm>
      )}
      {!closed && !open && (
        <div className="glass space-y-4 p-5">
          <p className="text-sm leading-6 text-muted">Akun nonaktif tidak bisa membuka aplikasi, memakai API, atau menerima notifikasi dan email. Catatannya tetap tersimpan.</p>
          <button type="button" className="secondary danger-key w-full" onClick={() => setOpen(true)}>Nonaktifkan akun</button>
        </div>
      )}
      {open && (
        <ActionForm serverAction={deactivateUserAction} onSuccess={() => setOpen(false)} className="glass space-y-4 p-5">
          <div role="group" aria-label="Contoh alasan" className="flex flex-wrap gap-2.5">
            {reasonPresets.map(([label, value]) => (
              <button key={label} type="button" aria-pressed={text === value} onClick={() => setText(value)}
                className="tile choice min-h-10 !rounded-xl px-3 text-xs font-medium">{label}</button>
            ))}
          </div>
          <div className="space-y-2">
            <label htmlFor={field} className="block text-sm font-medium">Alasan</label>
            <textarea id={field} name="reason" rows={4} required minLength={MIN_REASON} maxLength={MAX_REASON} value={text}
              onChange={(event) => setText(event.target.value)} className="field min-h-28 resize-y" aria-describedby={`${field}-hint`}
              placeholder="Jelaskan dengan sopan dan jelas." />
            <p id={`${field}-hint`} className="flex justify-between gap-3 text-xs leading-5 text-muted">
              <span>Dibaca langsung oleh pengguna.</span><span className="shrink-0 tabular-nums">{text.length}/{MAX_REASON}</span>
            </p>
          </div>
          <div className="grid gap-3">
            <input type="hidden" name="id" value={id} />
            <SubmitButton>{closed ? "Simpan alasan" : "Nonaktifkan sekarang"}</SubmitButton>
            <button type="button" className="secondary" onClick={() => { setOpen(false); setText(reason ?? ""); }}>Batal</button>
          </div>
          <Feedback />
        </ActionForm>
      )}
    </section>
  );
}
