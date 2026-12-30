"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import {
  BACKGROUNDS, buildPalette, colorHex, COLORS, CORNERS, defaultAppearance, FONTS, rgbToHex, SIZES, type Appearance,
} from "@/domain/appearance";
import { resetAppearance, setAppearance, setThemeMode, useAppearance, type ThemeMode } from "@/lib/appearance-store";
import { useHydrated } from "@/lib/use-hydrated";

const modes: { id: ThemeMode; label: string; icon: "sun" | "moon" | "device" }[] = [
  { id: "terang", label: "Terang", icon: "sun" },
  { id: "gelap", label: "Gelap", icon: "moon" },
  { id: "perangkat", label: "Perangkat", icon: "device" },
];
const fontFamilies: Record<Appearance["font"], string> = {
  inter: "var(--font-inter)",
  manrope: "var(--font-manrope)",
  jakarta: "var(--font-jakarta)",
  plex: "var(--font-plex)",
  perangkat: "var(--font-device)",
};
const sampleSizes: Record<Appearance["size"], string> = { kecil: "text-base", normal: "text-xl", besar: "text-2xl" };
const sampleCorners: Record<Appearance["corner"], string> = { siku: "0", kecil: "5px", sedang: "10px", besar: "18px" };

function Group({ label, hint, className, children }: { label: string; hint?: string; className: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} aria-describedby={hint ? `${id}-hint` : undefined}>
      <h2 id={id} className="section-title">{label}</h2>
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs leading-5 text-muted">{hint}</p>}
      <div className={`mt-3 grid gap-2 ${className}`}>{children}</div>
    </section>
  );
}

function Choice({ active, onClick, className = "", style, children }: {
  active: boolean; onClick: () => void; className?: string; style?: CSSProperties; children: ReactNode;
}) {
  const ready = useHydrated();
  return (
    <button type="button" disabled={!ready} aria-pressed={active} onClick={onClick} style={style}
      className={`tile choice flex min-h-16 min-w-0 flex-col items-center justify-center gap-1.5 px-1 py-2.5 text-xs font-medium leading-4 ${className}`}>
      {children}
    </button>
  );
}

function Swatch({ color }: { color: string }) {
  return <span aria-hidden="true" style={{ backgroundColor: color }} className="h-7 w-7 rounded-full border-2 border-surface shadow-[0_0_0_1px_rgb(var(--line)/.2)]" />;
}

function Toggle({ label, note, checked, onChange }: { label: string; note: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  const ready = useHydrated();
  return (
    <li className="flex items-center gap-4 border-b border-line/10 py-4 last:border-0">
      <div className="min-w-0 flex-1">
        <p id={id} className="text-sm font-semibold">{label}</p>
        <p id={`${id}-note`} className="mt-0.5 text-xs leading-5 text-muted">{note}</p>
      </div>
      <button type="button" role="switch" disabled={!ready} aria-checked={checked} aria-labelledby={id} aria-describedby={`${id}-note`}
        onClick={() => onChange(!checked)} className="switch-key">
        <span aria-hidden="true">{checked && <Icon name="check" strokeWidth={3} className="h-4 w-4 text-accent" />}</span>
      </button>
    </li>
  );
}

export function AppearanceSettings() {
  const { appearance, mode, dark } = useAppearance();
  const ready = useHydrated();
  const custom = !COLORS.some((color) => color.id === appearance.color);
  const swatch = (color: string) => rgbToHex(buildPalette({ ...defaultAppearance, color })[dark ? "dark" : "light"].accent);
  const isDefault = mode === "perangkat" &&
    (Object.keys(defaultAppearance) as (keyof Appearance)[]).every((key) => appearance[key] === defaultAppearance[key]);
  const canVibrate = ready && "vibrate" in navigator;

  return (
    <div className="space-y-8">
      <section aria-label="Contoh tampilan" className="hero-card">
        <p className="text-sm font-medium text-hero-muted">Contoh jatah aman hari ini</p>
        <p className="mt-1 text-4xl font-semibold tracking-[-.05em] tabular-nums">Rp 75.000</p>
        <div aria-hidden="true" className="mt-4 flex h-3 gap-[3px]">
          <span className="flex-[5] rounded-[4px] bg-hero-warm" />
          <span className="flex-[3] rounded-[4px] bg-hero-ink/70" />
        </div>
        <p className="mt-3 text-xs leading-5 text-hero-muted">Warna, font, ukuran, dan sudut di seluruh aplikasi ikut berubah.</p>
      </section>

      <Group label="Mode" hint="Perangkat mengikuti mode terang atau gelap di HP-mu." className="grid-cols-3">
        {modes.map(({ id, label, icon }) => (
          <Choice key={id} active={ready && mode === id} onClick={() => setThemeMode(id)}>
            <Icon name={icon} className="h-5 w-5" />
            {label}
          </Choice>
        ))}
      </Group>

      <Group label="Warna utama" hint="Terang-gelapnya disesuaikan otomatis agar tulisan tetap terbaca." className="grid-cols-3">
        {COLORS.map(({ id, label }) => (
          <Choice key={id} active={ready && appearance.color === id} onClick={() => setAppearance({ color: id })}>
            <Swatch color={swatch(id)} />
            {label}
          </Choice>
        ))}
        <label aria-current={custom || undefined}
          className="tile choice press relative flex min-h-16 min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 px-1 py-2.5 text-center text-xs font-medium leading-4">
          <span aria-hidden="true"
            style={{ background: custom ? swatch(appearance.color) : "conic-gradient(#d9534f, #e0a030, #4caf6d, #2f8fc4, #7a55c7, #d9534f)" }}
            className="h-7 w-7 rounded-full border-2 border-surface shadow-[0_0_0_1px_rgb(var(--line)/.2)]" />
          Pilih sendiri
          <input type="color" disabled={!ready} value={colorHex(appearance.color)} aria-label="Pilih warna sendiri"
            onChange={(event) => setAppearance({ color: event.target.value.toLowerCase() })} className="choice-input opacity-0" />
        </label>
      </Group>

      <Group label="Latar" hint="Senada mengikuti warna utama. Polos memakai putih bersih, atau hitam pekat di mode gelap." className="grid-cols-3">
        {BACKGROUNDS.map(({ id, label }) => {
          const palette = buildPalette({ ...appearance, background: id })[dark ? "dark" : "light"];
          return (
            <Choice key={id} active={ready && appearance.background === id} onClick={() => setAppearance({ background: id })}>
              <Swatch color={rgbToHex(palette.canvas)} />
              {label}
            </Choice>
          );
        })}
      </Group>

      <Group label="Gaya huruf" className="grid-cols-2">
        {FONTS.map(({ id, label }) => (
          <Choice key={id} active={ready && appearance.font === id} onClick={() => setAppearance({ font: id })}
            style={{ fontFamily: fontFamilies[id] }} className="last:col-span-2">
            <span aria-hidden="true" className="text-2xl font-semibold leading-7">Aa 123</span>
            {label}
          </Choice>
        ))}
      </Group>

      <Group label="Ukuran teks" className="grid-cols-3">
        {SIZES.map(({ id, label }) => (
          <Choice key={id} active={ready && appearance.size === id} onClick={() => setAppearance({ size: id })}>
            <span aria-hidden="true" className={`flex h-7 items-center font-semibold ${sampleSizes[id]}`}>A</span>
            {label}
          </Choice>
        ))}
      </Group>

      <Group label="Ukuran sudut" className="grid-cols-4">
        {CORNERS.map(({ id, label }) => (
          <Choice key={id} active={ready && appearance.corner === id} onClick={() => setAppearance({ corner: id })}>
            <span aria-hidden="true" style={{ borderTopLeftRadius: sampleCorners[id] }} className="h-6 w-6 border-l-[3px] border-t-[3px] border-current" />
            {label}
          </Choice>
        ))}
      </Group>

      <section aria-labelledby="kenyamanan">
        <h2 id="kenyamanan" className="section-title mb-3">Kenyamanan</h2>
        <ul className="glass px-4">
          <Toggle label="Kontras tinggi" note="Teks sekunder dibuat lebih tegas."
            checked={appearance.contrast} onChange={(contrast) => setAppearance({ contrast })} />
          <Toggle label="Kurangi animasi" note="Kiki dan perpindahan tampilan dibuat lebih tenang."
            checked={appearance.calm} onChange={(calm) => setAppearance({ calm })} />
          <Toggle label="Hiasan hari besar" note="Latar khusus di Beranda dan halaman utama, misalnya saat tahun baru."
            checked={appearance.festive} onChange={(festive) => setAppearance({ festive })} />
          {canVibrate && (
            <Toggle label="Getaran tombol" note="Getar singkat saat menekan papan angka."
              checked={appearance.haptics} onChange={(haptics) => setAppearance({ haptics })} />
          )}
        </ul>
      </section>

      <button type="button" disabled={!ready || isDefault} onClick={resetAppearance} className="secondary !min-h-12 w-full">
        Kembalikan ke bawaan
      </button>
    </div>
  );
}
