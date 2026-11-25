"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import type { ActionResult } from "@/lib/action-result";
import type { TourStep } from "./tutorial-steps";

const PAD = 8; // jarak sorotan dari elemen
const GAP = 14; // jarak kartu dari sorotan
const MARGIN = 16; // jarak minimal kartu dari tepi layar
const FIND_FRAMES = 90; // ±1,5 detik menunggu elemen muncul (mis. setelah pindah halaman)
const SCROLL_TOP = 28; // elemen digulir ke dekat atas agar kartu muat di bawahnya
const BOTTOM_CLEAR = 96; // ruang untuk navigasi bawah saat kartu di atas elemen
const MIN_SPOT = 44; // tinggi minimal sorotan yang dipotong kartu

type Box = { top: number; left: number; width: number; height: number };

function findTarget(targets: readonly string[] | undefined): HTMLElement | null {
  for (const name of targets ?? []) {
    const element = document.querySelector<HTMLElement>(`[data-tour="${name}"]`);
    if (element && element.getClientRects().length > 0) return element;
  }
  return null;
}

// Elemen di dalam lapisan fixed (mis. navigasi bawah) tidak perlu digulir.
function insideFixed(element: HTMLElement) {
  for (let node: HTMLElement | null = element; node; node = node.parentElement)
    if (getComputedStyle(node).position === "fixed") return true;
  return false;
}

function sameBox(a: Box | null, b: Box | null) {
  return a === b || (!!a && !!b && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height);
}

// Posisi kartu: di bawah sorotan jika muat, lalu di atasnya. Jika keduanya
// tidak muat (layar pendek atau elemen tinggi), kartu menempel di tepi yang
// lebih jauh dan sorotan dipotong agar tidak tertutup kartu.
function placement(
  box: Box | null,
  card: { width: number; height: number },
): { card: CSSProperties; spot: Box | null } {
  if (!box) return { card: { left: "50%", top: "50%", transform: "translate(-50%, -50%)" }, spot: null };
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const width = Math.min(card.width, viewportWidth - MARGIN * 2);
  const height = Math.min(card.height, viewportHeight - MARGIN * 2);
  const left = Math.max(MARGIN, Math.min(box.left + box.width / 2 - width / 2, viewportWidth - MARGIN - width));
  let spotTop = Math.max(4, box.top - PAD);
  let spotBottom = Math.min(viewportHeight - 4, box.top + box.height + PAD);
  const below = spotBottom + GAP;
  const above = spotTop - GAP - height;
  let top: number;
  if (below + height <= viewportHeight - MARGIN) top = below;
  else if (above >= MARGIN) top = above;
  else if (viewportHeight - spotBottom >= spotTop) {
    top = viewportHeight - MARGIN - height;
    spotBottom = Math.max(spotTop + MIN_SPOT, Math.min(spotBottom, top - GAP));
  } else {
    top = MARGIN;
    spotTop = Math.min(spotBottom - MIN_SPOT, Math.max(spotTop, top + height + GAP));
  }
  const spotLeft = Math.max(4, box.left - PAD);
  const spotRight = Math.min(viewportWidth - 4, box.left + box.width + PAD);
  return {
    card: { left, top },
    spot: { top: spotTop, left: spotLeft, width: spotRight - spotLeft, height: spotBottom - spotTop },
  };
}

// Gulir secukupnya tanpa membuat ruang kosong di bawah halaman:
// 1. elemen di dekat atas layar, kartu di bawahnya;
// 2. jika halaman tidak bisa digulir sejauh itu, elemen tetap terlihat di
//    bagian bawah layar dan kartu berada di atasnya;
// 3. hanya jika keduanya tidak mungkin, tambahkan ruang gulir secukupnya.
function scrollToTarget(element: HTMLElement, cardHeight: number, reduced: boolean) {
  document.body.style.paddingBottom = "";
  const viewportHeight = window.innerHeight;
  const rect = element.getBoundingClientRect();
  const absoluteTop = rect.top + window.scrollY;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - viewportHeight);
  const behavior = reduced ? "auto" : "smooth";
  const below = Math.max(0, absoluteTop - SCROLL_TOP);
  if (below <= maxScroll) return window.scrollTo({ top: below, behavior });
  const aboveTop = MARGIN + cardHeight + GAP + PAD; // posisi elemen di layar
  const above = Math.min(maxScroll, Math.max(0, absoluteTop - aboveTop));
  const topInView = absoluteTop - above;
  if (topInView >= aboveTop && topInView + rect.height + PAD <= viewportHeight - BOTTOM_CLEAR)
    return window.scrollTo({ top: above, behavior });
  document.body.style.paddingBottom = `${Math.ceil(below - maxScroll)}px`;
  window.scrollTo({ top: below, behavior });
}

export function KikiTour({
  open,
  steps,
  onFinish,
  onClose,
  route,
}: {
  open: boolean;
  steps: readonly TourStep[];
  onFinish: (intent: "complete" | "skip") => Promise<ActionResult>;
  onClose: () => void;
  /** Halaman tempat tur berjalan; tur pindah ke sana saat dibuka. */
  route?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const card = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = useRef(false);
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [cardSize, setCardSize] = useState({ width: 360, height: 320 });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const current = steps[step];
  const last = step === steps.length - 1;

  // Buka: kunci gulir halaman dan mulai dari langkah pertama.
  useEffect(() => {
    if (!open) return;
    const { overflow, paddingBottom } = document.body.style;
    document.body.style.overflow = "hidden";
    setStep(0);
    setError("");
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingBottom = paddingBottom;
    };
  }, [open]);

  useEffect(() => {
    if (open && route && pathname !== route) router.push(route);
  }, [open, pathname, route, router]);

  // Cari elemen yang disorot; tunggu sebentar karena halaman bisa masih dimuat.
  useEffect(() => {
    if (!open) return;
    setTarget(null);
    setBox(null);
    document.body.style.paddingBottom = "";
    if (!current.targets?.length) return;
    let frames = 0;
    let frame = 0;
    const look = () => {
      const element = findTarget(current.targets);
      if (element) {
        if (!insideFixed(element)) scrollToTarget(element, card.current?.offsetHeight ?? 0, reduced);
        setTarget(element);
      } else if (frames++ < FIND_FRAMES) frame = requestAnimationFrame(look);
    };
    look();
    return () => cancelAnimationFrame(frame);
  }, [open, step, pathname, current.targets, reduced]);

  // Ikuti posisi elemen selama digulir, berubah ukuran, atau animasi.
  useEffect(() => {
    if (!open || !target) return;
    let frame = 0;
    const update = () => {
      const rect = target.getBoundingClientRect();
      const next = { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
      setBox((previous) => (sameBox(previous, next) ? previous : next));
    };
    const loop = () => {
      update();
      frame = requestAnimationFrame(loop);
    };
    // Gulir dan ubah ukuran juga memperbarui posisi, jika frame animasi ditahan browser.
    window.addEventListener("scroll", update, { passive: true, capture: true });
    window.addEventListener("scrollend", update, { capture: true });
    window.addEventListener("resize", update);
    loop();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("scrollend", update, { capture: true });
      window.removeEventListener("resize", update);
    };
  }, [open, target]);

  useLayoutEffect(() => {
    if (!open || !card.current) return;
    const element = card.current;
    const measure = () => setCardSize({ width: element.offsetWidth, height: element.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [open, step, mounted]);

  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open, step, mounted]);

  function trapFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      void dismiss("skip");
      return;
    }
    if (event.key !== "Tab") return;
    event.preventDefault();
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    if (!buttons.length) return;
    const index = buttons.findIndex((button) => button === document.activeElement);
    const next = event.shiftKey ? (index <= 0 ? buttons.length - 1 : index - 1) : (index + 1) % buttons.length;
    buttons[next].focus();
  }

  async function dismiss(intent: "complete" | "skip") {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      const result = await onFinish(intent);
      if (result.status !== "success") {
        setError(result.message);
        return;
      }
      onClose();
      router.refresh();
    } catch {
      setError("Belum bisa menyimpan status panduan. Periksa koneksimu lalu coba kembali.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  if (!open || !mounted) return null;
  const layout = placement(box, cardSize);
  const spot = layout.spot;
  // Hanya ukuran yang dianimasikan; posisi mengikuti elemen tiap frame saat digulir.
  const motion = reduced ? "none" : "width .25s ease, height .25s ease";
  const intro = step === 0;
  // Portal ke body: pembungkus halaman yang memakai transform akan menggeser elemen fixed.
  return createPortal(
    <>
      {/* Lapisan penahan klik agar halaman tidak tersentuh selama tur. */}
      <div aria-hidden="true" className="fixed inset-0 z-[70] touch-none" data-tour-overlay />
      {spot ? (
        <div
          aria-hidden="true"
          data-tour-spotlight
          className="pointer-events-none fixed z-[70] rounded-[1.25rem] ring-2 ring-accent/70"
          style={{
            top: spot.top,
            left: spot.left,
            width: spot.width,
            height: spot.height,
            boxShadow: "0 0 0 9999px rgb(16 26 24 / 0.6)",
            transition: motion,
          }}
        />
      ) : (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] bg-[rgb(16_26_24/0.6)]" />
      )}
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-title"
        aria-describedby="tutorial-description"
        onKeyDown={trapFocus}
        className="kiki-tour fixed z-[71] overflow-y-auto overscroll-contain rounded-panel border border-line/15 bg-canvas p-4 text-ink shadow-glass sm:p-5"
        style={layout.card}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted" aria-live="polite">
            Langkah {step + 1} dari {steps.length}
          </p>
          <button
            type="button"
            className="-mr-2 min-h-10 px-2 text-sm text-muted underline underline-offset-4"
            disabled={pending}
            onClick={() => void dismiss("skip")}
          >
            Lewati
          </button>
        </div>
        <ol aria-label="Progres panduan" className="flex gap-1">
          {steps.map((item, index) => (
            <li
              key={item.title}
              aria-current={index === step ? "step" : undefined}
              className={`h-1 flex-1 rounded-full ${index <= step ? "bg-accent" : "bg-line/15"}`}
            >
              <span className="sr-only">Langkah {index + 1}</span>
            </li>
          ))}
        </ol>
        {intro && <KikiMotionArtwork pose="ready" className="mx-auto mt-3 h-24 w-24" />}
        <div className={`mt-3 flex items-center gap-3 ${intro ? "justify-center text-center" : ""}`}>
          {!intro && <KikiMotionArtwork pose="ready" className="h-11 w-11 shrink-0" />}
          <h2
            ref={heading}
            tabIndex={-1}
            id="tutorial-title"
            className="text-base font-semibold leading-snug tracking-tight focus:outline-none sm:text-lg"
          >
            {current.title}
          </h2>
        </div>
        <p id="tutorial-description" className={`mt-2 text-sm leading-6 text-muted ${intro ? "text-center" : ""}`}>
          {current.description}
        </p>
        {current.tip && <p className="mt-3 rounded-xl bg-accent/5 px-3 py-2 text-xs leading-5">{current.tip}</p>}
        {error && <p role="alert" className="mt-3 text-sm leading-6 text-danger">{error}</p>}
        <div className="mt-4 flex items-center justify-between gap-3" aria-busy={pending}>
          <button
            type="button"
            className="secondary"
            disabled={intro || pending}
            onClick={() => setStep((value) => value - 1)}
          >
            Kembali
          </button>
          <button
            type="button"
            className="primary min-h-11"
            disabled={pending}
            onClick={() => (last ? void dismiss("complete") : setStep((value) => value + 1))}
          >
            {pending ? "Menyimpan…" : last ? "Selesai" : "Selanjutnya"}
          </button>
        </div>
      </div>
    </>,
    document.body,
  );
}
