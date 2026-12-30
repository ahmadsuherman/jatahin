"use client";
import { useEffect } from "react";

const pressable = "a[href], button, summary, label.press";
const MINIMUM_MS = 120;

/**
 * Menandai elemen yang sedang ditekan dengan [data-pressed] minimal sesaat, karena
 * ketukan cepat di layar sentuh sering selesai sebelum gaya :active sempat terlihat.
 */
export function PressFeedback() {
  useEffect(() => {
    let pressed: { element: Element; at: number } | null = null;
    const release = () => {
      if (!pressed) return;
      const { element, at } = pressed;
      pressed = null;
      window.setTimeout(() => element.removeAttribute("data-pressed"), Math.max(0, MINIMUM_MS - (performance.now() - at)));
    };
    const cancel = () => {
      pressed?.element.removeAttribute("data-pressed");
      pressed = null;
    };
    const press = (event: PointerEvent) => {
      cancel();
      if (event.button !== 0 || !(event.target instanceof Element)) return;
      const element = event.target.closest(pressable);
      if (!element || element.matches(":disabled")) return;
      element.setAttribute("data-pressed", "");
      pressed = { element, at: performance.now() };
    };
    document.addEventListener("pointerdown", press, { passive: true });
    document.addEventListener("pointerup", release, { passive: true });
    // Terjadi saat sentuhan berubah menjadi gulir.
    document.addEventListener("pointercancel", cancel, { passive: true });
    window.addEventListener("blur", cancel);
    return () => {
      cancel();
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("pointerup", release);
      document.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", cancel);
    };
  }, []);
  return null;
}
