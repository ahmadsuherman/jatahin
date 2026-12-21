"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import { previews } from "./app-preview-content";

export function AppPreview() {
  const [selected, setSelected] = useState(0);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div className="mt-5">
      <div role="tablist" aria-label="Cara kerja Jatahin" className="grid grid-cols-3 gap-2">
        {previews.map((preview, index) => (
          <button
            key={preview.image}
            ref={(element) => { tabs.current[index] = element; }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={selected === index}
            aria-controls={`${id}-panel-${index}`}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => {
              let next: number;
              if (event.key === "ArrowRight") next = (index + 1) % previews.length;
              else if (event.key === "ArrowLeft") next = (index + previews.length - 1) % previews.length;
              else if (event.key === "Home") next = 0;
              else if (event.key === "End") next = previews.length - 1;
              else return;
              event.preventDefault();
              setSelected(next);
              tabs.current[next]?.focus();
            }}
            className={`min-h-11 rounded-xl border text-sm font-medium ${selected === index ? "border-accent/30 bg-accent/10 text-accent" : "border-line/10 text-muted"}`}
          >
            <span className="mr-1.5 text-xs">{index + 1}.</span>{" "}{preview.tab}
          </button>
        ))}
      </div>
      {previews.map((preview, index) => (
        <div key={preview.image} role="tabpanel" id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`} hidden={selected !== index} tabIndex={0} className="mt-4">
          <div className="min-h-36 text-center">
            <h3 className="flex min-h-14 items-center justify-center text-lg font-semibold tracking-tight">{preview.title}</h3>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted">{preview.description}</p>
          </div>
          <div className="rounded-panel border border-line/15 bg-surface/40 p-4 shadow-glass">
            <div className="relative mx-auto aspect-[1/2] w-full max-w-[300px] overflow-hidden rounded-[1.5rem] border border-line/15 bg-canvas">
              <Image src={`/images/previews/${preview.image}.png?v=3`} alt={preview.alt} fill sizes="(max-width: 372px) calc(100vw - 74px), 300px" className="object-cover dark:hidden" priority={index === 0} />
              <Image src={`/images/previews/${preview.image}-dark.png?v=3`} alt={preview.alt} fill sizes="(max-width: 372px) calc(100vw - 74px), 300px" className="hidden object-cover dark:block" priority={index === 0} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
