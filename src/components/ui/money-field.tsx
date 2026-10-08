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
}: MoneyFieldProps) {
  const ready = useHydrated();
  const id = useId();
  const initial = defaultValue === undefined ? "" : String(defaultValue);
  const [value, setValue] = useState({
    digits: initial,
    caret: null as number | null,
  });
  const input = useRef<HTMLInputElement>(null);
  const display = formatMoneyInput(value.digits);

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
    validate(element, value.digits);
    if (value.caret !== null && document.activeElement === element)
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
    if (digits !== value.digits) onValueChange?.(digits);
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
    if (edited.digits !== value.digits) onValueChange?.(edited.digits);
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        ref={input}
        id={id}
        className="field tabular-nums"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        required={required}
        disabled={!ready}
        value={display}
        placeholder={placeholder}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={change}
        onKeyDown={keyDown}
      />
      <input type="hidden" name={name} value={value.digits} />
      {hint && (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
