"use client";

import { useId } from "react";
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
      className="rounded-2xl border border-amber/25 bg-amber/5 p-4"
    >
      <h2 id={`${id}-title`} className="text-sm font-semibold">
        Periksa sebelum memulai
      </h2>
      <p id={`${id}-description`} className="mt-2 text-sm leading-6 text-muted">
        Periksa kembali deposit dan tanggal periodemu. Setelah cycle dibuat,
        deposit dan tanggal periode tidak bisa diubah. Pembayaran dan nominal
        aktual tetap bisa dikoreksi.
      </p>
      <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-6">
        <input
          type="checkbox"
          name="confirmed"
          value="yes"
          required
          checked={confirmed}
          disabled={pending}
          aria-describedby={`${id}-description`}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-accent"
        />
        <span>Saya sudah memeriksa data dan memahami ketentuan ini.</span>
      </label>
    </section>
  );
}
