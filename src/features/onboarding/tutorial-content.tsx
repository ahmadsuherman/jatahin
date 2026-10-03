"use client";

import type { Ref } from "react";
import { motion } from "framer-motion";
import { KikiMotionArtwork } from "@/components/mascot/kiki-motion-artwork";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { tutorialSteps } from "./tutorial-steps";

export function TutorialContent({
  step,
  headingRef,
}: {
  step: number;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const current = tutorialSteps[step];
  const reduced = useReducedMotion();
  return (
    <>
      <p className="mt-2 text-xs text-muted">
        Langkah {step + 1} dari {tutorialSteps.length}
      </p>
      <ol aria-label="Progres panduan" className="mt-3 flex gap-2">
        {tutorialSteps.map((item, index) => (
          <li
            key={item.title}
            aria-current={index === step ? "step" : undefined}
            className={`h-1.5 flex-1 rounded-full ${index <= step ? "bg-accent" : "bg-line/15"}`}
          >
            <span className="sr-only">Langkah {index + 1}</span>
          </li>
        ))}
      </ol>
      <KikiMotionArtwork pose="ready" className="mx-auto my-3 h-32 w-32" />
      <motion.div
        key={step}
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.18 }}
      >
        <h2
          ref={headingRef}
          tabIndex={-1}
          id="tutorial-title"
          className="text-2xl font-semibold leading-tight tracking-tight focus:outline-none"
        >
          {current.title}
        </h2>
        <p id="tutorial-description" className="mt-4 text-sm leading-6 text-muted">
          {current.description}
        </p>
        <p className="mt-4 rounded-2xl bg-accent/5 p-3 text-sm leading-6">
          {current.tip}
        </p>
      </motion.div>
    </>
  );
}
