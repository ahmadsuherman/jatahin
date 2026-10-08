import type { SVGProps } from "react";
const paths = {
  home: "m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
  check: "m5 12 4 4L19 6",
  plus: "M12 5v14M5 12h14",
  history: "M3 12a9 9 0 1 0 3-6M3 3v6h6M12 7v5l3 2",
  user: "M20 21v-2a7 7 0 0 0-14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  chevron: "m9 5 7 7-7 7",
  sun: "M12 3V1M12 23v-2M3 12H1M23 12h-2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  moon: "M20.5 13A9 9 0 0 1 11 3.5a9 9 0 1 0 9.5 9.5Z",
  wallet: "M20 8H5a2 2 0 0 1 0-4h13v4M3 6v13a2 2 0 0 0 2 2h15V8M16 12h5v5h-5z",
  logout: "M9 3H4v18h5M9 12h12m-4-4 4 4-4 4",
  leaf: "M20 3C9 2 3 7 5 15s14 7 15-12ZM5 21 16 9",
  edit: "m16 3 5 5-12 12-6 1 1-6ZM13 6l5 5",
  grip: "M8 5h.01M16 5h.01M8 12h.01M16 12h.01M8 19h.01M16 19h.01",
  up: "m6 15 6-6 6 6",
  down: "m6 9 6 6 6-6",
  coffee: "M4 8h12v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Zm12 1h2a3 3 0 0 1 0 6h-2M6 3v2m4-3v3m4-2v2M2 22h18",
  download: "M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4",
  eye: "M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  eyeOff: "m3 3 18 18M10 5a12 12 0 0 1 2 0c7 0 10 7 10 7a19 19 0 0 1-3 4M6 6a20 20 0 0 0-4 6s3 7 10 7a12 12 0 0 0 5-1M9 9a4 4 0 0 0 6 6",
} satisfies Record<string, string>;
export type IconName = keyof typeof paths;
export function Icon({
  name,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}
