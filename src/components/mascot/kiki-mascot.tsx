"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { KikiMotionArtwork } from "./kiki-motion-artwork";
import { useKiki } from "./kiki-provider";
import type { KikiMood } from "@/domain/kiki-mood";

interface KikiMascotProps {
  date?: string;
  budget?: { planned: number; spent: number; overTarget: boolean };
  welcome?: boolean;
  /** Pesan dan suasana saat Kiki tidak sedang makan. Tanpa `mood`, Kiki kekenyangan jika target terlewati. */
  message?: { title: string; description: string; mood?: KikiMood };
  /** Kartu mendatar dengan Kiki di samping teks. */
  row?: boolean;
  children?: ReactNode;
}

export function KikiMascot({ date, budget, welcome = false, message, row = false, children }: KikiMascotProps) {
  const { bite } = useKiki();
  const scene = useRef<HTMLElement>(null);
  const [petted, setPetted] = useState(0);
  useEffect(() => {
    if (!petted) return;
    const timer = setTimeout(() => setPetted(0), 1800);
    return () => clearTimeout(timer);
  }, [petted]);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) =>
        setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.6),
      { threshold: [0, 0.6] },
    );
    if (scene.current) observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);
  const eating = Boolean(date && bite?.date === date);
  const mood = message?.mood;
  const pose = eating ? "eating" : (mood ? mood === "full" : budget?.overTarget) ? "full" : "ready";
  const love = !eating && petted > 0;
  const title = eating
    ? "Nyam! Satu catatan selesai."
    : love
      ? "Purr… Kiki suka dielus."
      : pose === "full"
      ? "Wah, Kiki kekenyangan."
      : welcome
        ? "Kenalan dengan Kiki."
        : (message?.title ?? "Kiki siap menemanimu.");
  return (
    <>
      <section
        ref={scene}
        className={row ? "kiki-card" : "kiki-scene"}
        aria-label="Kiki, teman budgeting"
        data-kiki-state={pose}
        data-kiki-bite={eating ? bite?.id : undefined}
      >
        <div className={row ? "relative w-28 shrink-0" : "relative mx-auto w-44"}>
          <div className="absolute inset-x-3 bottom-4 top-8 rounded-full bg-mascot/10" />
          <button type="button" onClick={() => setPetted((count) => count + 1)} aria-label="Elus Kiki" className="kiki-pet relative block w-full">
            <KikiMotionArtwork pose={love ? "love" : eating ? "eating" : (mood ?? pose)} biteId={bite?.id} className="h-auto w-full" />
          </button>
        </div>
        <div className={row ? "min-w-0 flex-1" : "text-center"}>
          <p className={row ? "text-lg font-semibold leading-6 tracking-tight" : "text-sm font-semibold"} role="status" aria-live="polite">
            {title}
          </p>
          <p className={`mt-1.5 text-xs leading-5 text-muted ${row ? "" : "mx-auto max-w-64"}`}>
            {pose === "full" && !mood
              ? "Pengeluaran harian melewati target. Yuk, atur lagi jatah berikutnya."
              : welcome
                ? "Si oren pembawa rantang. Satu centang, satu suap."
                : (message?.description ?? "Satu centang, satu suap. Pelan-pelan, catatanmu jadi rapi.")}
          </p>
          {budget && (
            <p className="mt-3 text-xs tabular-nums text-muted">
              <span className="min-[360px]:whitespace-nowrap">Terpakai <BudgetAmount amount={budget.spent} /></span>{" "}
              <span aria-hidden="true" className={row ? "hidden" : ""}>/ </span>
              <span className={row ? "block whitespace-nowrap" : "whitespace-nowrap"}>Target <BudgetAmount amount={budget.planned} /></span>
            </p>
          )}
          {children}
        </div>
      </section>
      {eating &&
        !visible &&
        createPortal(
          <div
            data-kiki-floating
            aria-hidden="true"
            className="pointer-events-none fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] left-1/2 z-50 w-full max-w-app -translate-x-1/2 px-5"
          >
            <div className="flex items-center gap-3 rounded-2xl border border-line/15 bg-canvas/95 px-4 py-2 shadow-glass backdrop-blur-xl">
              <KikiMotionArtwork
                pose="eating"
                biteId={bite?.id}
                className="h-16 w-16 shrink-0"
              />
              <p className="text-xs font-semibold">
                Nyam! Satu catatan selesai.
              </p>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
