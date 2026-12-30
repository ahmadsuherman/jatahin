"use client";

import { useId, useRef, useState } from "react";
import { previews } from "./app-preview-content";
import { PhoneFrame } from "./public-ui";

export function AppPreview() {
  const [selected, setSelected] = useState(0);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div className="mt-5">
      <div role="tablist" aria-label="Cara kerja Jatahin" className="grid grid-cols-4 gap-2">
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
            className="tile choice min-h-14 !rounded-xl px-0.5 text-[min(0.75rem,3.6vw)] font-medium"
          >
            <span className="block text-[0.625rem] opacity-70">{index + 1}.</span>{" "}{preview.tab}
          </button>
        ))}
      </div>
      {previews.map((preview, index) => (
        <div key={preview.image} role="tabpanel" id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`} hidden={selected !== index} tabIndex={0} className="mt-4">
          <div className="min-h-36 text-center">
            <h3 className="flex min-h-14 items-center justify-center text-lg font-semibold tracking-tight">{preview.title}</h3>
            <p className="mx-auto mt-1 max-w-xs text-sm leading-6 text-muted">{preview.description}</p>
          </div>
          <PhoneFrame image={preview.image} alt={preview.alt} className="phone-enter mx-auto w-full max-w-[270px]" />
        </div>
      ))}
    </div>
  );
}
