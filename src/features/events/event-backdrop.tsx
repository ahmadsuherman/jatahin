import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import type { EventScene, FestiveEvent } from "@/domain/events";
import { ParallaxScene } from "./parallax-scene";

// Semua lapisan memakai kanvas 375×340. Logo dan salam ada di kiri, tombol di kanan atas,
// jadi gambar utama diletakkan di kanan pada y 75–205 dan kartu jatah menutup sisanya.
function Layer({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <svg viewBox="0 0 375 340" className="event-layer" style={{ "--depth": depth } as CSSProperties}>{children}</svg>
  );
}

const accent = "rgb(var(--accent))";
const amber = "rgb(var(--amber))";
const gold = "#efa94a";
const red = "#d6402f";

function Burst({ x, y, size, color, delay, rays = 12 }: { x: number; y: number; size: number; color: string; delay: number; rays?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth="2.4" strokeLinecap="round" className="event-burst" style={{ "--delay": `${delay}s` } as CSSProperties}>
      {Array.from({ length: rays }, (_, index) => {
        const long = index % 2 ? 0.72 : 1;
        return <line key={index} pathLength={1} x1="0" y1={-size * 0.18} x2="0" y2={-size * long} transform={`rotate(${(index * 360) / rays})`} />;
      })}
    </g>
  );
}

function Stars({ points, color }: { points: readonly (readonly [number, number, number])[]; color: string }) {
  return points.map(([x, y, r], index) => (
    <path key={index} fill={color} className="event-twinkle" style={{ "--delay": `${-index * 0.7}s` } as CSSProperties}
      d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`} />
  ));
}

function Falling({ colors, round = false }: { colors: readonly string[]; round?: boolean }) {
  return Array.from({ length: 16 }, (_, index) => {
    const x = (index * 97 + 23) % 367;
    const y = (index * 61 + 40) % 200;
    const style = { "--delay": `${-((index * 1.7) % 9)}s`, "--fall": `${7 + (index % 4) * 1.5}s` } as CSSProperties;
    return round
      ? <circle key={index} cx={x} cy={y} r={1.6 + (index % 3) * 0.8} fill={colors[index % colors.length]} className="event-fall" style={style} />
      : <rect key={index} x={x} y={y} width="4" height="8" rx="1.5" fill={colors[index % colors.length]} transform={`rotate(${index * 37} ${x} ${y})`} className="event-fall" style={style} />;
  });
}

function Hanging({ x, length, delay, children }: { x: number; length: number; delay: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g className="event-sway" style={{ "--delay": `${delay}s` } as CSSProperties}>
        <path d={`M0-600V${length}`} stroke={amber} strokeWidth="1.4" />
        <g transform={`translate(0 ${length})`}>{children}</g>
      </g>
    </g>
  );
}

const Fanous = ({ scale = 1 }: { scale?: number }) => (
  <g transform={`scale(${scale})`}>
    <path d="M-6 6 0-2 6 6Z" fill={amber} />
    <path d="M-11 6H11L8 12H-8Z" fill={accent} />
    <path d="M-8 12H8L11 27 6 38H-6L-11 27Z" fill={gold} />
    <path d="M0 12V38M-8 12-4 38M8 12 4 38" stroke={accent} strokeWidth="1.3" fill="none" />
    <path d="M-8 38H8L5 43H-5Z" fill={accent} />
  </g>
);

const PaperLantern = ({ scale = 1 }: { scale?: number }) => (
  <g transform={`scale(${scale})`}>
    <rect x="-7" y="0" width="14" height="4" rx="1.5" fill={gold} />
    <ellipse cx="0" cy="17" rx="19" ry="14" fill={red} />
    <path d="M0 3C-9 8-9 26 0 31M0 3C9 8 9 26 0 31M0 3V31" stroke={gold} strokeWidth="1.1" fill="none" opacity=".75" />
    <rect x="-7" y="30" width="14" height="4" rx="1.5" fill={gold} />
    <path d="M-3 34V46M0 34V49M3 34V46" stroke={gold} strokeWidth="1.5" strokeLinecap="round" />
  </g>
);

const Ketupat = ({ scale = 1 }: { scale?: number }) => (
  <g transform={`scale(${scale})`}>
    <path d="M0 0 21 21 0 42-21 21Z" fill={accent} />
    <path d="M-15.7 15.7 5.3 36.7M-10.5 10.5 10.5 31.5M-5.2 5.2 15.7 26.3" stroke={gold} strokeWidth="3" />
    <path d="M15.7 15.7-5.3 36.7M10.5 10.5-10.5 31.5M5.2 5.2-15.7 26.3" stroke="rgb(var(--canvas))" strokeWidth="1.6" opacity=".65" />
    <path d="M0 42C-3 50-9 52-10 60M0 42C2 51 7 53 7 62" stroke={accent} strokeWidth="2.6" strokeLinecap="round" fill="none" />
  </g>
);

function Moon({ x, y, r }: { x: number; y: number; r: number }) {
  return <path transform={`translate(${x} ${y}) rotate(-24)`} fill={gold} d={`M${r * 0.35}-${r * 0.94}A${r} ${r} 0 1 0 ${r * 0.35} ${r * 0.94}A${r * 0.8} ${r * 0.8} 0 1 1 ${r * 0.35}-${r * 0.94}Z`} />;
}

const Mosque = () => (
  <path fill={accent} opacity=".2" d="M0 340V196H22V150L27 138 32 150V196H70C70 172 92 170 98 152 104 170 126 172 126 196H168V206H214V196H226C226 164 262 160 270 134 278 160 314 164 314 196H328V142L334 126 340 142V196H375V340Z" />
);

type Point = readonly [x: number, y: number];

/** Untaian bendera sepanjang lengkung dari `from` ke `to`, tertarik ke arah `via`. */
function Bunting({ from, via, to, count, color = red }: { from: Point; via: Point; to: Point; count: number; color?: string }) {
  const at = (t: number, axis: 0 | 1) => (1 - t) ** 2 * from[axis] + 2 * t * (1 - t) * via[axis] + t ** 2 * to[axis];
  return (
    <g>
      <path d={`M${from.join(" ")}Q${via.join(" ")} ${to.join(" ")}`} stroke={amber} strokeWidth="1.5" fill="none" />
      {Array.from({ length: count }, (_, index) => {
        const t = (index + 0.5) / count;
        return (
          <g key={index} transform={`translate(${at(t, 0).toFixed(1)} ${at(t, 1).toFixed(1)})`}>
            <g className="event-sway" style={{ "--delay": `${-index * 0.4}s` } as CSSProperties}>
              <path d="M-9 0H9L5.6 9H-5.6Z" fill={color} />
              <path d="M-5.6 9H5.6L0 24Z" fill="#fffdf8" stroke={color} strokeOpacity=".25" strokeWidth=".8" />
            </g>
          </g>
        );
      })}
    </g>
  );
}

/** Di bawah menu, pangkal untaian disembunyikan di balik tombol menu agar tidak menggantung di udara. */
const topBunting = (belowNav: boolean): { from: Point; via: Point; to: Point; count: number } => belowNav
  ? { from: [216, 40], via: [300, 104], to: [392, 62], count: 7 }
  : { from: [128, -14], via: [232, 86], to: [392, 58], count: 11 };

const Pine = ({ x, y, scale }: { x: number; y: number; scale: number }) => (
  <path transform={`translate(${x} ${y}) scale(${scale})`} d="M0-60 16-36H9L24-14H14L31 12H-31L-14-14H-24L-9-36H-16ZM-5 12H5V60H-5Z" />
);

const scenes: Record<EventScene, (year: number, belowNav: boolean) => ReactNode> = {
  "tahun-baru": (year) => (
    <>
      <Layer depth={0.5}>
        <Stars color={gold} points={[[186, 40, 6], [212, 92, 4], [30, 82, 4], [150, 74, 5], [354, 96, 5], [236, 24, 4]]} />
      </Layer>
      <Layer depth={0.32}>
        <defs>
          <linearGradient id="angka-tahun" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor={gold} />
            <stop offset="1" stopColor={accent} />
          </linearGradient>
        </defs>
        <text x="366" y="156" textAnchor="end" fontSize="68" fontWeight="800" letterSpacing="-5" fill="url(#angka-tahun)" className="event-number">{year}</text>
      </Layer>
      <Layer depth={0.16}>
        <Burst x={214} y={62} size={40} color={gold} delay={0} />
        <Burst x={322} y={98} size={34} color={accent} delay={-1.3} rays={14} />
        <Burst x={292} y={184} size={20} color={red} delay={-2.4} rays={10} />
      </Layer>
      <Layer depth={-0.08}><Falling colors={[gold, accent, red]} /></Layer>
    </>
  ),
  imlek: () => (
    <>
      <Layer depth={0.45}><Stars color={gold} points={[[176, 96, 5], [234, 128, 4], [352, 84, 5], [286, 168, 4]]} /></Layer>
      <Layer depth={0.28}><Hanging x={196} length={18} delay={-1}><PaperLantern scale={0.72} /></Hanging><Hanging x={344} length={92} delay={-2}><PaperLantern scale={0.8} /></Hanging></Layer>
      <Layer depth={0.12}><Hanging x={250} length={74} delay={0}><PaperLantern scale={1.25} /></Hanging></Layer>
      <Layer depth={-0.08}><Falling colors={[gold, red]} /></Layer>
    </>
  ),
  ramadan: () => (
    <>
      <Layer depth={0.5}><Moon x={302} y={122} r={34} /><Stars color={gold} points={[[336, 96, 5], [250, 88, 4], [214, 126, 4], [30, 84, 3], [350, 158, 4]]} /></Layer>
      <Layer depth={0.3}><Mosque /></Layer>
      <Layer depth={0.12}><Hanging x={190} length={16} delay={-1}><Fanous scale={0.8} /></Hanging><Hanging x={236} length={42} delay={0}><Fanous /></Hanging></Layer>
    </>
  ),
  idulfitri: () => (
    <>
      <Layer depth={0.5}><Moon x={330} y={112} r={24} /><Stars color={gold} points={[[176, 88, 5], [290, 88, 4], [354, 154, 4], [208, 140, 3]]} /></Layer>
      <Layer depth={0.3}><Mosque /></Layer>
      <Layer depth={0.12}><Hanging x={196} length={14} delay={-1.2}><Ketupat scale={0.72} /></Hanging><Hanging x={254} length={76} delay={0}><Ketupat scale={1.15} /></Hanging></Layer>
      <Layer depth={-0.08}><Falling colors={[gold, accent]} /></Layer>
    </>
  ),
  kemerdekaan: (_, belowNav) => (
    <>
      {!belowNav && <Layer depth={0.4}><Bunting from={[392, 92]} via={[318, 176]} to={[212, 214]} count={8} /></Layer>}
      <Layer depth={0.2}><Bunting {...topBunting(belowNav)} /></Layer>
      <Layer depth={0.14}><Burst x={262} y={122} size={30} color={red} delay={0} /><Burst x={344} y={182} size={20} color={gold} delay={-1.8} rays={10} /></Layer>
      <Layer depth={-0.08}><Falling colors={[red, "#fffdf8", gold]} /></Layer>
    </>
  ),
  natal: () => (
    <>
      <Layer depth={0.5}><Stars color={gold} points={[[300, 82, 9], [214, 90, 4], [186, 42, 5], [350, 112, 4]]} /></Layer>
      <Layer depth={0.34}><g fill={accent} opacity=".22"><Pine x={222} y={186} scale={0.9} /><Pine x={352} y={176} scale={1.15} /></g></Layer>
      <Layer depth={0.2}><g fill={accent} opacity=".5"><Pine x={300} y={164} scale={1.15} /></g></Layer>
      <Layer depth={-0.1}><Falling round colors={["rgb(var(--snow))"]} /></Layer>
    </>
  ),
  perayaan: (_, belowNav) => (
    <>
      <Layer depth={0.5}><Stars color={gold} points={[[186, 96, 5], [230, 168, 4], [354, 170, 5], [30, 82, 4]]} /></Layer>
      <Layer depth={0.2}><Bunting color={accent} {...topBunting(belowNav)} /></Layer>
      <Layer depth={0.14}><Burst x={236} y={124} size={32} color={gold} delay={0} /><Burst x={318} y={148} size={40} color={accent} delay={-1.6} rays={14} /></Layer>
      <Layer depth={-0.08}><Falling colors={[gold, accent, red]} /></Layer>
    </>
  ),
};

/** Latar hari besar di Beranda dan halaman utama. Isinya hiasan saja; ucapannya ada di EventGreeting. `belowNav` menurunkan gambar ke bawah menu halaman publik. */
export function EventBackdrop({ event, belowNav = false }: { event: FestiveEvent | null; belowNav?: boolean }) {
  if (!event) return null;
  return (
    <ParallaxScene>
      <div className="event-sky" />
      <div className={`event-canvas ${belowNav ? "mt-[4.5rem]" : ""}`}>{scenes[event.scene](event.year, belowNav)}</div>
    </ParallaxScene>
  );
}

export function EventGreeting({ event }: { event: FestiveEvent | null }) {
  if (!event) return null;
  return (
    <p className="event-greeting flex items-center gap-1.5 text-sm font-semibold text-accent">
      <Icon name="sparkle" className="h-4 w-4 shrink-0 text-amber" />
      {event.greeting}
    </p>
  );
}

/** Contoh kecil untuk halaman admin. */
export function EventPreview({ event }: { event: FestiveEvent }) {
  return (
    <div className="relative h-52 overflow-hidden rounded-2xl border border-line/10 bg-canvas">
      <div aria-hidden="true" className="absolute inset-x-0 -top-4">
        <div className="event-canvas"><div className="event-sky" />{scenes[event.scene](event.year, false)}</div>
      </div>
      <div className="absolute inset-x-4 bottom-3"><EventGreeting event={event} /></div>
    </div>
  );
}
