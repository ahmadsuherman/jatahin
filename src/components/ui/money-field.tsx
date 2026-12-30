"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import {
  deleteMoneySeparator,
  formatMoneyInput,
  MAX_RUPIAH,
  moneyCaret,
  parseMoneyInput,
} from "@/lib/money-input";

interface MoneyFieldProps {
  label: string;
  name: string;
  defaultValue?: number;
  min?: number;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  className?: string;
  onValueChange?: (digits: string) => void;
  /** Nilai yang dikendalikan dari luar, misalnya oleh papan angka. */
  digits?: string;
  /** Tampil sebagai layar angka besar; keyboard HP tidak dibuka karena ada papan angka. */
  display?: boolean;
}

export function MoneyField({
  label,
  name,
  defaultValue,
  min = 0,
  required = false,
  placeholder,
  hint,
  className = "",
  onValueChange,
  digits: controlled,
  display: large = false,
}: MoneyFieldProps) {
  const ready = useHydrated();
  const id = useId();
  const initial = defaultValue === undefined ? "" : String(defaultValue);
  const [value, setValue] = useState({
    digits: initial,
    caret: null as number | null,
  });
  // Setelah tersimpan, nilai awal dari server berubah; tampilkan yang baru, bukan yang lama.
  const [seed, setSeed] = useState(initial);
  if (seed !== initial) {
    setSeed(initial);
    setValue({ digits: initial, caret: null });
  }
  const input = useRef<HTMLInputElement>(null);
  const current = controlled ?? value.digits;
  const display = formatMoneyInput(current);
  const tooLarge = Number(current) > MAX_RUPIAH;

  function validate(element: HTMLInputElement, digits: string) {
    const amount = Number(digits);
    element.setCustomValidity(
      digits && (amount < min || amount > MAX_RUPIAH)
        ? `Masukkan nominal antara ${formatMoneyInput(String(min))} dan ${formatMoneyInput(String(MAX_RUPIAH))} rupiah.`
        : "",
    );
  }

  useLayoutEffect(() => {
    const element = input.current;
    if (!element) return;
    validate(element, current);
    if (value.caret !== null && value.digits === current && document.activeElement === element)
      element.setSelectionRange(value.caret, value.caret);
  });

  useEffect(() => {
    const form = input.current?.form;
    const reset = (event: Event) => {
      if (!event.defaultPrevented) setValue({ digits: initial, caret: null });
    };
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [initial]);

  function change(event: ChangeEvent<HTMLInputElement>) {
    const element = event.currentTarget;
    const edited = element.value;
    const digits = parseMoneyInput(edited);
    if (digits === null) {
      element.value = display;
      return;
    }
    const before = edited
      .slice(0, element.selectionStart ?? edited.length)
      .replaceAll(".", "");
    const stripped = edited.replaceAll(".", "").length - digits.length;
    const caret = moneyCaret(
      formatMoneyInput(digits),
      Math.max(0, before.length - stripped),
    );
    validate(element, digits);
    setValue({ digits, caret });
    if (digits !== current) onValueChange?.(digits);
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Backspace" && event.key !== "Delete") return;
    const element = event.currentTarget;
    if (element.selectionStart !== element.selectionEnd) return;
    const edited = deleteMoneySeparator(
      display,
      element.selectionStart ?? 0,
      event.key,
    );
    if (!edited) return;
    event.preventDefault();
    validate(element, edited.digits);
    setValue(edited);
    if (edited.digits !== current) onValueChange?.(edited.digits);
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <label htmlFor={id} className={`block text-sm font-medium ${large ? "text-hero-muted" : ""}`}>
        {label}
      </label>
      <input
        ref={input}
        id={id}
        className={large ? `amount-display ${display.length > 10 ? "text-3xl" : display.length > 7 ? "text-4xl" : "text-5xl"}` : "field tabular-nums"}
        type="text"
        inputMode={large ? "none" : "numeric"}
        autoComplete="off"
        required={required}
        disabled={!ready}
        value={display}
        placeholder={placeholder}
        aria-invalid={tooLarge || undefined}
        aria-describedby={[tooLarge && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined}
        onChange={change}
        onKeyDown={keyDown}
      />
      <input type="hidden" name={name} value={current} />
      {tooLarge && (
        <p id={`${id}-error`} role="alert" className={`text-xs font-medium leading-relaxed ${large ? "text-hero-warn" : "text-danger"}`}>
          Nominal terlalu besar. Maksimal Rp{formatMoneyInput(String(MAX_RUPIAH))}.
        </p>
      )}
      {hint && (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
