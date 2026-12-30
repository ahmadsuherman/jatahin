"use client";
import { useState, type ReactNode } from "react";
import { ActionForm, useActionForm } from "@/components/ui/action-form";
import { Feedback } from "@/components/ui/form-controls";
import { Icon } from "@/components/ui/icon";
import type { AnnouncementStatus } from "@/domain/announcements";
import type { ActionResult } from "@/lib/action-result";

type Action = (previous: ActionResult, form: FormData) => Promise<ActionResult>;
const statuses: Record<AnnouncementStatus, [label: string, className: string]> = {
  tayang: ["Tayang", "bg-accent/15 text-accent"],
  terjadwal: ["Terjadwal", "bg-amber/15 text-amber"],
  dijeda: ["Dijeda", "bg-line/10 text-muted"],
  selesai: ["Selesai", "bg-line/10 text-muted"],
};

function PublishSwitch({ id, published, noun }: { id: string; published: boolean; noun: string }) {
  const { pending } = useActionForm();
  return (
    <>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="published" value={String(!published)} />
      <button type="submit" role="switch" disabled={pending} aria-checked={published} aria-label={`Tayangkan ${noun}`} className="switch-key">
        <span aria-hidden="true">{published && <Icon name="check" strokeWidth={3} className="h-4 w-4 text-accent" />}</span>
      </button>
      <Feedback plain />
    </>
  );
}

function DeleteButton() {
  const { pending } = useActionForm();
  return (
    <button type="submit" disabled={pending} className="secondary danger-key !min-h-11 !rounded-xl text-xs">
      {pending ? "Menghapus…" : "Ya, hapus"}
    </button>
  );
}

/** Kartu di halaman admin: status, sakelar tayang, ubah, dan hapus dengan konfirmasi. */
export function ManagedItem({ id, noun, status, published, badge, publishAction, deleteAction, editor, children }: {
  id: string; noun: string; status: AnnouncementStatus; published: boolean; badge?: string;
  publishAction: Action; deleteAction: Action; editor: (close: () => void) => ReactNode; children: ReactNode;
}) {
  const [mode, setMode] = useState<"lihat" | "ubah" | "hapus">("lihat");
  const [label, tone] = statuses[status];
  if (mode === "ubah") return <li className="glass p-5">{editor(() => setMode("lihat"))}</li>;
  return (
    <li className="glass space-y-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-[0.6875rem] font-semibold">
          <span className={`rounded-lg px-2 py-1 ${tone}`}>{label}</span>
          {badge && <span className="rounded-lg bg-amber/15 px-2 py-1 text-amber">{badge}</span>}
        </div>
        {status !== "selesai" && (
          <ActionForm serverAction={publishAction} className="text-right text-xs"><PublishSwitch id={id} published={published} noun={noun} /></ActionForm>
        )}
      </div>
      {children}
      {mode === "hapus" ? (
        <ActionForm serverAction={deleteAction} className="space-y-3 rounded-2xl bg-danger/10 p-3">
          <input type="hidden" name="id" value={id} />
          <p role="alert" className="text-xs leading-5">Hapus {noun} ini? Tindakan ini tidak bisa dibatalkan.</p>
          <div className="grid grid-cols-2 gap-2">
            <DeleteButton />
            <button type="button" onClick={() => setMode("lihat")} className="secondary !min-h-11 !rounded-xl text-xs">Batal</button>
          </div>
          <Feedback />
        </ActionForm>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setMode("ubah")} className="secondary !min-h-11 !rounded-xl text-xs">Ubah</button>
          <button type="button" onClick={() => setMode("hapus")} className="secondary !min-h-11 !rounded-xl text-xs text-danger">Hapus</button>
        </div>
      )}
    </li>
  );
}
