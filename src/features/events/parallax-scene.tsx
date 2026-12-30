"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Menggerakkan lapisan lewat --shift (gulir) dan --tilt (kursor); tiap lapisan mengalikannya dengan --depth. */
export function ParallaxScene({ children }: { children: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const element = scene.current;
    if (!element) return;
    let frame = 0;
    let visible = true;
    let tilt = 0;
    const draw = () => {
      frame = 0;
      element.style.setProperty("--shift", String(Math.min(Math.max(window.scrollY, 0), 480)));
      element.style.setProperty("--tilt", tilt.toFixed(3));
    };
    const request = () => {
      if (visible && !reduced) frame ||= requestAnimationFrame(draw);
    };
    const point = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      tilt = (event.clientX / window.innerWidth) * 2 - 1;
      request();
    };
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      element.toggleAttribute("data-paused", !visible);
      request();
    });
    watcher.observe(element);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("pointermove", point, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("pointermove", point);
      element.style.removeProperty("--shift");
      element.style.removeProperty("--tilt");
    };
  }, [reduced]);
  return <div ref={scene} aria-hidden="true" className="event-scene">{children}</div>;
}
