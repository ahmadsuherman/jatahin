"use client";
import type { InputHTMLAttributes, ReactNode } from "react";
import { useActionForm } from "./action-form";
import type { ActionResult } from "@/lib/action-result";
export function Field({
  label,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium">{label}</span>
      <input className="field" {...props} />
      {hint && (
        <span className="block text-xs leading-relaxed text-muted">{hint}</span>
      )}
    </label>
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
  const { pending } = useActionForm();
  return (
    <button
      type="submit"
      className={secondary ? "secondary" : "primary"}
      disabled={pending || disabled}
      {...props}
    >
      {pending ? "Menyimpan…" : children}
    </button>
  );
}
export function Feedback({ result: provided }: { result?: ActionResult } = {}) {
  const { result: current } = useActionForm();
  const result = provided ?? current;
  if (!result.message) return null;
  return (
    <p
      role={result.status === "error" ? "alert" : "status"}
      className={`rounded-xl px-3 py-2 text-sm leading-relaxed ${result.status === "error" ? "bg-danger/10 text-danger" : "bg-accent/10 text-accent"}`}
    >
      {result.message}
    </p>
  );
}
