"use client";

import { useEffect } from "react";

// Mengingat posisi gulir halaman dan memulihkannya saat halaman dimuat ulang.
// Skeleton loading membuat halaman pendek sesaat, jadi pemulihan bawaan browser
// sering kembali ke atas; ini menunggu konten cukup tinggi lalu menggulir.
export function ScrollMemory({ storageKey }: { storageKey: string }) {
  useEffect(() => {
    const key = `jatahin-scroll:${storageKey}`;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    let saved: number | null = null;
    try {
      saved = navigation?.type === "reload" ? Number(sessionStorage.getItem(key)) || null : null;
    } catch {}
    let attempts = 0;
    let frame = 0;
    const restore = () => {
      if (saved === null) return;
      const reachable = document.documentElement.scrollHeight - window.innerHeight >= saved;
      if (reachable || attempts++ > 60) window.scrollTo({ top: saved, behavior: "instant" });
      else frame = requestAnimationFrame(restore);
    };
    restore();
    let pending = false;
    const remember = () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        try {
          sessionStorage.setItem(key, String(Math.round(window.scrollY)));
        } catch {}
      });
    };
    window.addEventListener("scroll", remember, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", remember);
    };
  }, [storageKey]);
  return null;
}
