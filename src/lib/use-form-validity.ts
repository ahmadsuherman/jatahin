"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type FormValidator = (data: FormData) => boolean;

function isValid(form: HTMLFormElement, validate?: FormValidator) {
  for (const field of form.elements) {
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) continue;
    if (field.matches(":disabled")) {
      if (field.required) return false;
      continue;
    }
    if (!field.validity.valid) return false;
    if (field instanceof HTMLSelectElement || (field instanceof HTMLInputElement && ["hidden", "checkbox", "radio"].includes(field.type))) continue;
    const value = field.value.trim();
    if (field.required && !value) return false;
    if (value && field.minLength > 0 && value.length < field.minLength) return false;
    if (field.maxLength >= 0 && value.length > field.maxLength) return false;
  }
  try {
    return validate?.(new FormData(form)) ?? true;
  } catch {
    return false;
  }
}

export function useFormValidity(validate?: FormValidator) {
  const form = useRef<HTMLFormElement>(null);
  const validator = useRef(validate);
  const [valid, setValid] = useState(false);

  useLayoutEffect(() => {
    validator.current = validate;
    if (form.current) setValid(isValid(form.current, validate));
  }, [validate]);

  useEffect(() => {
    const element = form.current;
    if (!element) return;
    let frame: number | null = null;
    const refresh = () => {
      // Cukup satu pengecekan per frame; menjadwal ulang akan tertunda terus selama ada animasi di formulir.
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        setValid(isValid(element, validator.current));
      });
    };
    const observer = new MutationObserver(refresh);
    observer.observe(element, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["value", "checked", "disabled", "required", "min", "max", "minlength", "maxlength"],
    });
    for (const event of ["input", "change", "reset"]) element.addEventListener(event, refresh);
    refresh();
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      for (const event of ["input", "change", "reset"]) element.removeEventListener(event, refresh);
    };
  }, []);

  return { form, valid };
}
