import type { ReactNode } from "react";
import { kikiColors as c } from "@/lib/brand";
import type { KikiMood } from "@/domain/kiki-mood";

const gold = "#F4B942", water = "#8CC7E8", heart = "#D9564A", night = "#6F74A8";
const star = (x: number, y: number, r: number) =>
  `${Array.from({ length: 10 }, (_, index) => {
    const angle = (Math.PI / 5) * index - Math.PI / 2, size = index % 2 ? r * 0.48 : r;
    return `${index ? "L" : "M"}${(x + size * Math.cos(angle)).toFixed(1)} ${(y + size * Math.sin(angle)).toFixed(1)}`;
  }).join("")}Z`;
const heartAt = (x: number, y: number, s: number) =>
  `M${x} ${y + 8 * s}C${x - 16 * s} ${y - 2 * s} ${x - 8 * s} ${y - 13 * s} ${x} ${y - 5 * s}C${x + 8 * s} ${y - 13 * s} ${x + 16 * s} ${y - 2 * s} ${x} ${y + 8 * s}Z`;
const drop = (x: number, y: number, s: number) =>
  `M${x} ${y}q${7 * s} ${9 * s} ${7 * s} ${14 * s}a${7 * s} ${7 * s} 0 0 1-${14 * s} 0q0-${5 * s} ${7 * s}-${14 * s}Z`;

/** `w` menebalkan garis untuk ikon kecil. Semua fungsi di sini juga dipakai saat membuat PNG, jadi tanpa hook. */
type Draw = (w: number) => ReactNode;
const openEyes = (look = 0) => (
  <g>
    <ellipse cx="85" cy="88" rx="6.5" ry="8" fill={c.ink} />
    <ellipse cx="135" cy="88" rx="6.5" ry="8" fill={c.ink} />
    <circle cx={87 + look} cy="84.5" r="2.4" fill="#fff" />
    <circle cx={137 + look} cy="84.5" r="2.4" fill="#fff" />
  </g>
);
const brows = (w: number) => <path d="m74 77 14-6m58 6-14-6" stroke={c.ink} strokeWidth={3 * w} strokeLinecap="round" />;
const line = (d: string, w: number, width = 3) => <path d={d} stroke={c.ink} strokeWidth={width * w} strokeLinecap="round" />;
const arcs = "M79 88q6-9 12 0m38 0q6-9 12 0", wide = "M76 90q9-13 18 0m32 0q9-13 18 0";
const smile = "M110 101v5m0 0q-5 7-10 0m10 0q5 7 10 0";
const laugh = (
  <g>
    <path d="M97 104q13 3 26 0q-1 15-13 15t-13-15Z" fill={c.ink} />
    <ellipse cx="110" cy="115" rx="6" ry="3" fill={c.blush} />
  </g>
);

const faces: Record<KikiMood, Draw> = {
  ready: (w) => <g>{line(arcs, w)}{line(smile, w, 2.5)}</g>,
  eating: (w) => <g>{line(arcs, w)}<ellipse cx="110" cy="110" rx="7" ry="8" fill={c.ink} /></g>,
  full: (w) => <g>{line("m78 84 13 4m-13 0 13-4m39 4 13-4m-13 0 13 4", w)}{line("M105 110q5-5 10 0", w, 2.5)}</g>,
  happy: (w) => <g>{line(wide, w)}{laugh}</g>,
  party: (w) => <g>{line(wide, w)}{laugh}</g>,
  proud: (w) => (
    <g>
      <path d={`${star(85, 87, 12)}${star(135, 87, 12)}`} fill={gold} stroke={c.ink} strokeWidth={2 * w} strokeLinejoin="round" />
      {laugh}
    </g>
  ),
  love: (w) => (
    <g>
      <path d={`${heartAt(85, 89, 1)}${heartAt(135, 89, 1)}`} fill={heart} stroke={c.ink} strokeWidth={2 * w} strokeLinejoin="round" />
      {line(smile, w, 2.5)}
    </g>
  ),
  waiting: (w) => <g>{openEyes(1)}{line("M105 109h10", w, 2.5)}</g>,
  sad: (w) => (
    <g>
      {brows(w)}
      {openEyes()}
      {line("M102 113q8-8 16 0", w)}
      <path className="kiki-tear" d={drop(76, 95, 0.75)} fill={water} stroke={c.ink} strokeWidth={1.5 * w} />
    </g>
  ),
  worried: (w) => <g>{brows(w)}{openEyes()}{line("M99 111q3.7-6 7.4 0t7.4 0 7.4 0", w, 2.5)}</g>,
  sleepy: (w) => <g>{line("M77 86q8 8 16 0m34 0q8 8 16 0", w)}<ellipse cx="110" cy="109" rx="5" ry="4" fill={c.ink} /></g>,
};

/** Hiasan di sekitar kepala. */
const extras: Partial<Record<KikiMood, Draw>> = {
  proud: (w) => (
    <g>
      <path d="m88 40-5-25 15 11 12-17 12 17 15-11-5 25Z" fill={gold} stroke={c.ink} strokeWidth={2.5 * w} strokeLinejoin="round" />
      <path className="kiki-twinkle" d={`${star(38, 40, 8)}${star(187, 48, 7)}`} fill={gold} />
    </g>
  ),
  party: (w) => (
    <g>
      <path d="M88 43 110 7l22 36q-22 7-44 0Z" fill={c.lunchbox} stroke={c.ink} strokeWidth={2.5 * w} strokeLinejoin="round" />
      <path d="m102 23 16 0m-23 12 30 0" stroke={gold} strokeWidth="5" strokeLinecap="round" />
      <circle cx="110" cy="8" r="6" fill={heart} stroke={c.ink} strokeWidth={2 * w} />
      <g className="kiki-twinkle" strokeWidth="5" strokeLinecap="round">
        <path d="m34 34 5 5m150-3 5-5" stroke={heart} /><path d="m30 62-6 2m164 0 7 2" stroke={gold} /><path d="m48 12 1 6m121-6-2 6" stroke={c.lunchbox} />
      </g>
    </g>
  ),
  love: () => <path className="kiki-float" d={`${heartAt(183, 40, 0.9)}${heartAt(40, 34, 0.65)}`} fill={heart} />,
  waiting: () => <g className="kiki-float" fill={c.stripe}><circle cx="170" cy="38" r="3.5" /><circle cx="178" cy="27" r="4.5" /><circle cx="186" cy="12" r="6" /></g>,
  worried: (w) => <path className="kiki-tear" d={drop(166, 46, 1)} fill={water} stroke={c.ink} strokeWidth={2 * w} />,
  sleepy: (w) => (
    <g className="kiki-float" stroke={night} strokeLinecap="round" strokeLinejoin="round">
      <path d="M165 34h10l-10 11h10" strokeWidth={3.5 * w} /><path d="M176 8h13l-13 15h13" strokeWidth={4 * w} />
    </g>
  ),
};

export function KikiHead({ mood, w = 1 }: { mood: KikiMood; w?: number }) {
  // Telinga turun saat sedih atau cemas.
  const droop = mood === "sad" ? 24 : mood === "worried" ? 12 : 0;
  const ear = (d: string, inner: string, turn: number, x: number) => (
    <g transform={turn ? `translate(0 ${Math.abs(turn) / 3}) rotate(${turn} ${x} 62)` : undefined}>
      <path d={d} fill={c.orange} stroke={c.ink} strokeWidth={3 * w} strokeLinejoin="round" />
      <path d={inner} fill={c.blush} />
    </g>
  );
  return (
    <g>
      {ear("M51 67 59 21q3-7 9-2l30 28", "m61 51 4-21 18 23", -droop, 70)}
      {ear("M170 67 162 21q-3-7-9-2l-30 28", "m158 53-4-21-18 23", droop, 150)}
      <path
        d="M47 83c0-32 24-43 63-43s65 11 65 43c0 29-22 49-65 49S47 112 47 83Z"
        fill={c.orange} stroke={c.ink} strokeWidth={3 * w}
      />
      <path d="m99 43 3 14m9-16v14m12-12-3 14" stroke={c.stripe} strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="110" cy="106" rx="33" ry="22" fill={c.cream} />
      <ellipse cx="70" cy="100" rx="10" ry="5" fill={c.blush} opacity=".7" />
      <ellipse cx="150" cy="100" rx="10" ry="5" fill={c.blush} opacity=".7" />
      <path d="m105 96 5 5 5-5Z" fill={c.ink} />
      {faces[mood](w)}
      <path d="m47 96 23 3m-19 7 18-3m102-7-23 3m19 7-18-3" stroke={c.ink} strokeWidth={2 * w} strokeLinecap="round" />
      {extras[mood]?.(w)}
    </g>
  );
}

const tiles: Partial<Record<KikiMood, string>> = {
  happy: "#DDEBD8", proud: "#FBE7B0", love: "#F9DAD4", party: "#D6E8E0",
  waiting: "#F3E4CF", sad: "#D7E7F0", worried: "#E3E8DC", sleepy: "#DAD9EE",
};

/** Ikon kepala Kiki dengan latar sesuai suasananya, juga untuk gambar notifikasi. */
export function KikiMoodIcon({ mood, size = 64, className }: { mood: KikiMood; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="22 -15 176 176" fill="none" aria-hidden="true" className={className} data-kiki-mood={mood}>
      <rect x="22" y="-15" width="176" height="176" rx="54" fill={tiles[mood] ?? c.cream} />
      {KikiHead({ mood, w: 1.6 })}
    </svg>
  );
}
