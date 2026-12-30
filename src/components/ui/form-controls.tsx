"use client";
import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { useActionForm } from "./action-form";
import type { ActionResult } from "@/lib/action-result";
import { useHydrated } from "@/lib/use-hydrated";
export function Field({
  label,
  hint,
  id: providedId,
  "aria-describedby": describedBy,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const description = [describedBy, hint ? `${id}-hint` : undefined].filter(Boolean).join(" ") || undefined;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input className="field" {...props} id={id} aria-describedby={description} />
      {hint && (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted">{hint}</p>
      )}
    </div>
  );
}
export function SubmitButton({
  children,
  secondary = false,
  disabled = false,
  ...props
}: {
  children: ReactNode;
  secondary?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string;
}) {
  const { pending, valid } = useActionForm();
  const ready = useHydrated();
  return (
    <button
      type="submit"
      className={secondary ? "secondary" : "primary"}
      disabled={pending || disabled || !ready || !valid}
      {...props}
    >
      {pending ? "Menyimpan…" : children}
    </button>
  );
}
export function Feedback({ result: provided, plain = false }: { result?: ActionResult; plain?: boolean } = {}) {
  const { result: current } = useActionForm();
  const result = provided ?? current;
  if (!result.message) return null;
  return (
    <p
      role={result.status === "error" ? "alert" : "status"}
      className={plain ? "" : `rounded-xl px-3 py-2 text-sm leading-relaxed ${result.status === "error" ? "bg-danger/10 text-danger" : "bg-accent/10 text-accent"}`}
    >
      {result.message}
    </p>
  );
}
