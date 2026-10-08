"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BudgetAmount } from "@/features/budget/budget-amount";
import { KikiMotionArtwork } from "./kiki-motion-artwork";
import { useKiki } from "./kiki-provider";

interface KikiMascotProps {
  date?: string;
  budget?: { planned: number; spent: number; overTarget: boolean };
  welcome?: boolean;
}

export function KikiMascot({ date, budget, welcome = false }: KikiMascotProps) {
  const { bite } = useKiki();
  const scene = useRef<HTMLElement>(null);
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
  const pose = eating ? "eating" : budget?.overTarget ? "full" : "ready";
  const title = eating
    ? "Nyam! Satu catatan selesai."
    : pose === "full"
      ? "Wah, Kiki kekenyangan."
      : welcome
        ? "Kenalan dengan Kiki."
        : "Kiki siap menemanimu.";
  return (
    <>
      <section
        ref={scene}
        className="kiki-scene"
        aria-label="Kiki, teman budgeting"
        data-kiki-state={pose}
        data-kiki-bite={eating ? bite?.id : undefined}
      >
        <div className="relative mx-auto w-44">
          <div className="absolute inset-x-3 bottom-4 top-8 rounded-full bg-mascot/10" />
          <KikiMotionArtwork
            pose={pose}
            biteId={bite?.id}
            className="relative h-auto w-full"
          />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold" role="status" aria-live="polite">
            {title}
          </p>
          <p className="mx-auto mt-1.5 max-w-64 text-xs leading-5 text-muted">
            {pose === "full"
              ? "Pengeluaran harian melewati target. Yuk, atur lagi jatah berikutnya."
              : welcome
                ? "Si oren pembawa rantang. Satu centang, satu suap."
                : "Satu centang, satu suap. Pelan-pelan, catatanmu jadi rapi."}
          </p>
          {budget && (
            <p className="mt-3 text-xs tabular-nums text-muted">
              Terpakai <BudgetAmount amount={budget.spent} /> <span aria-hidden="true">/</span>{" "}
              Target <BudgetAmount amount={budget.planned} />
            </p>
          )}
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
