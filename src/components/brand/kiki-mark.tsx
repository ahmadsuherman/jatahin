import type { SVGProps } from "react";
import { kikiColors as c } from "@/lib/brand";

export function KikiMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <rect width="64" height="64" rx="20" fill={c.cream} />
      <path
        d="M12 29 13 10 29 21M52 29 51 10 35 21"
        fill={c.orange}
        stroke={c.ink}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="m16 21 1-6 6 8m25-2-1-6-6 8" fill={c.blush} />
      <ellipse
        cx="32"
        cy="36"
        rx="25"
        ry="20"
        fill={c.orange}
        stroke={c.ink}
        strokeWidth="2.5"
      />
      <path
        d="m26 18 2 6m4-7v6m6-5-2 6"
        stroke={c.stripe}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="32" cy="44" rx="13" ry="9" fill={c.cream} />
      <path
        d="M20 35q3-4 6 0m12 0q3-4 6 0"
        stroke={c.ink}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="m29 40 3 3 3-3Z" fill={c.ink} />
      <path
        d="M32 43v2m0 0q-3 4-5 0m5 0q3 4 5 0M10 41l7 1m30 0 7-1"
        stroke={c.ink}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
