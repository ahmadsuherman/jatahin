import { useEffect, useState } from "react";

const START = 96;
const TURN = 12;

/**
 * Dok mengecil saat halaman digulir ke bawah dan kembali penuh saat digulir ke atas,
 * di dekat ujung halaman, atau ketika berpindah halaman.
 */
export function useCompactDock(pathname: string) {
  const [compactOn, setCompactOn] = useState<string | null>(null);
  useEffect(() => {
    let anchor = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const atEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 24;
      // Tur Kiki mengunci gulir halaman; posisi tombol yang disorot tidak boleh berubah.
      if (y < START || atEnd || document.body.style.overflow === "hidden") {
        anchor = y;
        setCompactOn(null);
      } else if (y > anchor + TURN) {
        anchor = y;
        setCompactOn(pathname);
      } else if (y < anchor - TURN) {
        anchor = y;
        setCompactOn(null);
      }
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);
  return compactOn === pathname;
}
