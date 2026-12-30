import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Angka bergulir ke nilai baru saat berubah; tampil langsung ketika pertama dimuat. */
export function useRollingNumber(value: number) {
  const reduced = useReducedMotion();
  const shown = useRef(value);
  const [current, setCurrent] = useState(value);
  useEffect(() => {
    if (shown.current === value) return;
    const update = (next: number) => {
      shown.current = next;
      setCurrent(next);
    };
    if (reduced) {
      update(value);
      return;
    }
    const controls = animate(shown.current, value, {
      duration: 0.7,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (next) => update(Math.round(next)),
      onComplete: () => update(value),
    });
    return () => controls.stop();
  }, [value, reduced]);
  return current;
}
