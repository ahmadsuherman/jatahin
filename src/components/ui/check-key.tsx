"use client";
import { useActionForm } from "./action-form";

/** Kotak centang berbentuk tombol: menonjol saat kosong, tetap tertekan saat dicentang. */
export function CheckKey({ checked, label, disabled = false }: { checked: boolean; label: string; disabled?: boolean }) {
  const { pending } = useActionForm();
  return (
    <button type="submit" role="checkbox" aria-checked={checked} aria-label={label} disabled={pending || disabled} className="check-key">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-5 w-5">
        <path d="m5 12 4.5 4.5L19 7" pathLength={1} />
      </svg>
    </button>
  );
}
