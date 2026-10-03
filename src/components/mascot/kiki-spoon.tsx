import type { ReactNode } from "react";
import { kikiColors as c } from "@/lib/brand";

export function KikiSpoon({ rice }: { rice?: ReactNode } = {}) {
  return (
    <g stroke={c.ink} strokeWidth="2.5" strokeLinecap="round">
      <path d="M56 130q-6 12 14 18" strokeWidth="3" />
      <path d="m72 145 13-28" stroke="#798B80" strokeWidth="5" />
      <ellipse
        cx="88"
        cy="113"
        rx="9"
        ry="6"
        transform="rotate(-25 88 113)"
        fill="#B3C3B6"
      />
      {rice ?? (
        <ellipse cx="88" cy="111" rx="7" ry="4" fill={c.cream} stroke="none" />
      )}
      <ellipse cx="70" cy="148" rx="12" ry="9" fill={c.orange} />
    </g>
  );
}
