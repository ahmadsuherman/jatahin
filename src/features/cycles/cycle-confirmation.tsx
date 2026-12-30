"use client";

import { useId } from "react";
import { Icon } from "@/components/ui/icon";
import { useActionForm } from "@/components/ui/action-form";

export function CycleConfirmation({
  confirmed,
  onChange,
}: {
  confirmed: boolean;
  onChange: (confirmed: boolean) => void;
}) {
  const id = useId();
  const { pending } = useActionForm();
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="glass p-5"
    >
      <h2 id={`${id}-title`} className="section-title">
        Periksa sebelum memulai
      </h2>
      <p id={`${id}-description`} className="mt-2 text-sm leading-6 text-muted">
        Periksa kembali jatah awal dan tanggal periode jatahmu. Setelah disimpan,
        jatah awal dan tanggalnya tidak bisa diubah. Pembayaran dan jumlah yang
        dibayar tetap bisa dikoreksi.
      </p>
      <label className="tile press relative mt-4 flex cursor-pointer items-start gap-3 p-4 text-sm leading-6">
        <input
          type="checkbox"
          name="confirmed"
          value="yes"
          required
          checked={confirmed}
          disabled={pending}
          aria-describedby={`${id}-description`}
          onChange={(event) => onChange(event.target.checked)}
          className="choice-input peer"
        />
        <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-line/30 text-transparent transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-canvas">
          <Icon name="check" strokeWidth={3} className="h-4 w-4" />
        </span>
        <span>Saya sudah memeriksa data dan memahami ketentuan ini.</span>
      </label>
    </section>
  );
}
