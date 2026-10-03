"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { finishTutorialAction } from "./actions";
import { tutorialSteps } from "./tutorial-steps";
import { TutorialContent } from "./tutorial-content";

export function KikiTutorial({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = useRef(false);
  const [step, setStep] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const last = step === tutorialSteps.length - 1;

  useEffect(() => {
    if (open) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      setStep(0);
      setError("");
      dialog.current?.showModal();
      heading.current?.focus();
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    } else {
      dialog.current?.close();
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      heading.current?.focus();
      dialog.current?.scrollTo({ top: 0 });
    }
  }, [step, open]);

  function trapFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    event.preventDefault();
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    if (!buttons.length) return;
    const index = buttons.findIndex((button) => button === document.activeElement);
    const next = event.shiftKey
      ? index <= 0 ? buttons.length - 1 : index - 1
      : (index + 1) % buttons.length;
    buttons[next].focus();
  }

  async function dismiss(intent: "complete" | "skip") {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      const form = new FormData();
      form.set("intent", intent);
      const result = await finishTutorialAction(form);
      if (result.status !== "success") {
        setError(result.message);
        return;
      }
      onClose();
      router.refresh();
    } catch {
      setError(
        "Belum bisa menyimpan status panduan. Periksa koneksimu lalu coba kembali.",
      );
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="kiki-tutorial rounded-panel border border-line/15 bg-canvas p-5 text-ink shadow-glass sm:p-6"
      aria-labelledby="tutorial-title"
      aria-describedby="tutorial-description"
      aria-modal="true"
      onKeyDown={trapFocus}
      onCancel={(event) => {
        event.preventDefault();
        void dismiss("skip");
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">Kenalan dengan Jatahin</p>
        <button
          type="button"
          className="min-h-11 px-2 text-sm text-muted underline underline-offset-4"
          disabled={pending}
          onClick={() => void dismiss("skip")}
        >
          Lewati
        </button>
      </div>
      <TutorialContent step={step} headingRef={heading} />
      {error && (
        <p role="alert" className="mt-4 text-sm leading-6 text-danger">{error}</p>
      )}
      <div className="mt-5 flex items-center justify-between gap-3" aria-busy={pending}>
        <button
          type="button"
          className="secondary"
          disabled={step === 0 || pending}
          onClick={() => setStep((value) => value - 1)}
        >
          Kembali
        </button>
        <button
          type="button"
          className="primary"
          disabled={pending}
          onClick={() => last ? void dismiss("complete") : setStep((value) => value + 1)}
        >
          {pending ? "Menyimpan…" : last ? "Selesai" : "Selanjutnya"}
        </button>
      </div>
    </dialog>
  );
}
