/** Pilihan tampilan yang bisa diatur pengguna. Urutan di sini adalah urutan di halaman Tampilan. */
export const COLORS = [
  { id: "hijau", label: "Hijau", hex: "#24765e" },
  { id: "toska", label: "Toska", hex: "#0b7f8c" },
  { id: "biru", label: "Biru", hex: "#1f66d0" },
  { id: "indigo", label: "Indigo", hex: "#5146cf" },
  { id: "ungu", label: "Ungu", hex: "#8a3fb8" },
  { id: "merah-muda", label: "Merah muda", hex: "#c4367c" },
  { id: "terakota", label: "Terakota", hex: "#b4522a" },
  { id: "arang", label: "Arang", hex: "#56605f" },
] as const;
export const FONTS = [
  { id: "inter", label: "Inter" },
  { id: "manrope", label: "Manrope" },
  { id: "jakarta", label: "Plus Jakarta Sans" },
  { id: "plex", label: "IBM Plex Sans" },
  { id: "perangkat", label: "Font perangkat" },
] as const;
export const SIZES = [
  { id: "kecil", label: "Kecil" },
  { id: "normal", label: "Normal" },
  { id: "besar", label: "Besar" },
] as const;
export const CORNERS = [
  { id: "siku", label: "Siku" },
  { id: "kecil", label: "Kecil" },
  { id: "sedang", label: "Sedang" },
  { id: "besar", label: "Besar" },
] as const;
export const BACKGROUNDS = [
  { id: "bawaan", label: "Bawaan" },
  { id: "senada", label: "Senada" },
  { id: "polos", label: "Polos" },
] as const;

export interface Appearance {
  /** Id pada COLORS, atau heksadesimal pilihan sendiri. */
  color: string;
  font: (typeof FONTS)[number]["id"];
  size: (typeof SIZES)[number]["id"];
  corner: (typeof CORNERS)[number]["id"];
  background: (typeof BACKGROUNDS)[number]["id"];
  contrast: boolean;
  calm: boolean;
  haptics: boolean;
  /** Hiasan hari besar di Beranda dan halaman utama. */
  festive: boolean;
}

export const defaultAppearance: Appearance = {
  color: "hijau", font: "inter", size: "normal", corner: "sedang", background: "bawaan",
  contrast: false, calm: false, haptics: true, festive: true,
};

const hexPattern = /^#[0-9a-f]{6}$/;

/** Membaca pilihan tersimpan; isi yang rusak atau tidak dikenal kembali ke bawaan. */
export function parseAppearance(raw: string | null): Appearance {
  let saved: Record<string, unknown> = {};
  try {
    const value: unknown = JSON.parse(raw ?? "{}");
    if (value && typeof value === "object") saved = value as Record<string, unknown>;
  } catch {}
  const pick = <T extends string>(options: readonly { id: T }[], value: unknown, fallback: T) =>
    options.find((option) => option.id === value)?.id ?? fallback;
  const flag = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);
  const base = defaultAppearance;
  return {
    color: typeof saved.color === "string" && hexPattern.test(saved.color) ? saved.color : pick(COLORS, saved.color, "hijau"),
    font: pick(FONTS, saved.font, base.font),
    size: pick(SIZES, saved.size, base.size),
    corner: pick(CORNERS, saved.corner, base.corner),
    background: pick(BACKGROUNDS, saved.background, base.background),
    contrast: flag(saved.contrast, base.contrast),
    calm: flag(saved.calm, base.calm),
    haptics: flag(saved.haptics, base.haptics),
    festive: flag(saved.festive, base.festive),
  };
}

export type Rgb = readonly [number, number, number];
export type Palette = Record<string, Rgb>;

/** Salinan warna bawaan di globals.css; tests/appearance.test.ts memastikan keduanya sama. */
export const basePalette: { light: Palette; dark: Palette } = {
  light: {
    canvas: [243, 240, 232], ink: [25, 58, 50], muted: [91, 111, 104], accent: [36, 118, 94],
    surface: [255, 255, 255], line: [25, 58, 50],
    dock: [250, 253, 247], "dock-highlight": [255, 255, 255], "dock-tint": [216, 236, 224],
    "accent-edge": [22, 80, 63], "key-edge": [212, 214, 203],
    hero: [27, 84, 68], "hero-edge": [14, 54, 43], "hero-ink": [246, 250, 243], "hero-muted": [186, 214, 200],
    mesh: [127, 172, 133],
  },
  dark: {
    canvas: [16, 26, 24], ink: [237, 243, 236], muted: [161, 184, 173], accent: [138, 201, 170],
    surface: [31, 49, 43], line: [166, 199, 181],
    dock: [25, 43, 36], "dock-highlight": [207, 237, 221], "dock-tint": [44, 72, 58],
    "accent-edge": [78, 134, 109], "key-edge": [9, 16, 14],
    hero: [32, 74, 60], "hero-edge": [7, 14, 12], "hero-ink": [237, 243, 236], "hero-muted": [168, 200, 184],
    mesh: [127, 172, 133],
  },
};

type Lch = [lightness: number, chroma: number, hue: number];
const toLinear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const toGamma = (value: number) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);

function toLch(rgb: Rgb): Lch {
  const [r, g, b] = rgb.map((value) => toLinear(value / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, bb), Math.atan2(bb, a)];
}

function fromLch([lightness, chroma, hue]: Lch): Rgb {
  // Warna di luar jangkauan layar dilembutkan sampai bisa ditampilkan.
  for (let c = chroma; ; c = c < 0.002 ? 0 : c * 0.95) {
    const a = c * Math.cos(hue);
    const b = c * Math.sin(hue);
    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const linear = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    if (c === 0 || linear.every((value) => value >= -0.0005 && value <= 1.0005)) {
      const [r, g, bl] = linear.map((value) => Math.round(255 * toGamma(Math.min(1, Math.max(0, value)))));
      return [r, g, bl];
    }
  }
}

/** Rasio kontras WCAG (1–21). */
export function contrastRatio(first: Rgb, second: Rgb): number {
  const [low, high] = [first, second]
    .map((rgb) => {
      const [r, g, b] = rgb.map((value) => toLinear(value / 255));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    })
    .sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

/** Menggeser terang-gelap warna sampai cukup kontras dengan latarnya. */
function readable(color: Rgb, against: Rgb, target: number, step: number): Rgb {
  const [lightness, chroma, hue] = toLch(color);
  let result = color;
  for (let l = lightness; contrastRatio(result, against) < target && l > 0 && l < 1; ) {
    l += step;
    result = fromLch([l, chroma, hue]);
  }
  return result;
}

const mix = (from: Rgb, to: Rgb, amount: number): Rgb => {
  const [r, g, b] = from.map((value, index) => Math.round(value + (to[index] - value) * amount));
  return [r, g, b];
};

const hexToRgb = (hex: string): Rgb => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
};
export const rgbToHex = (rgb: Rgb) => `#${rgb.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
export const colorHex = (color: string) => COLORS.find((option) => option.id === color)?.hex ?? color;

/** Bagian warna yang membentuk identitas, dan bagian yang hanya diberi rona tipis. */
const vivid = new Set(["accent", "accent-edge", "hero", "hero-edge", "hero-muted", "mesh"]);

export function buildPalette({ color, background, contrast }: Pick<Appearance, "color" | "background" | "contrast">) {
  const [, chroma, hue] = toLch(hexToRgb(colorHex(color)));
  const [, baseChroma] = toLch(basePalette.light.accent);
  const strength = Math.min(1.9, chroma / baseChroma);
  const build = (mode: "light" | "dark"): Palette => {
    const dark = mode === "dark";
    const palette: Palette = { ...basePalette[mode] };
    if (color !== "hijau")
      for (const [name, rgb] of Object.entries(palette)) {
        // Latar terang yang hangat milik pilihan latar, bukan warna utama.
        if (!dark && (name === "canvas" || name === "key-edge")) continue;
        const [l, c] = toLch(rgb);
        palette[name] = fromLch([l, c * (vivid.has(name) ? strength : Math.min(1, strength)), hue]);
      }
    if (background === "senada") {
      const tint = Math.min(1, strength);
      palette.canvas = fromLch(dark ? [0.2, 0.035 * tint, hue] : [0.95, 0.022 * tint, hue]);
      palette["key-edge"] = fromLch(dark ? [0.13, 0.02 * tint, hue] : [0.86, 0.03 * tint, hue]);
    } else if (background === "polos") {
      palette.canvas = dark ? [0, 0, 0] : [250, 250, 250];
      palette["key-edge"] = dark ? [14, 14, 14] : [216, 216, 216];
      palette.mesh = palette.canvas;
      if (dark) {
        palette.surface = fromLch([0.27, 0.008, hue]);
        palette.dock = fromLch([0.24, 0.008, hue]);
        palette["hero-edge"] = mix(palette.hero, [0, 0, 0], 0.55);
      }
    }
    const step = dark ? 0.005 : -0.005;
    palette.accent = readable(palette.accent, palette.canvas, 4.6, step);
    palette.muted = contrast ? mix(palette.muted, palette.ink, 0.65) : readable(palette.muted, palette.canvas, 4.6, step);
    palette["hero-muted"] = contrast ? mix(palette["hero-muted"], palette["hero-ink"], 0.65) : readable(palette["hero-muted"], palette.hero, 4.6, 0.005);
    return palette;
  };
  return { light: build("light"), dark: build("dark") };
}

/** CSS yang menimpa warna bawaan; kosong selama warna, latar, dan kontras belum diubah. */
export function appearanceCss(appearance: Appearance): string {
  if (appearance.color === "hijau" && appearance.background === "bawaan" && !appearance.contrast) return "";
  const { light, dark } = buildPalette(appearance);
  const rules = (palette: Palette) => Object.entries(palette).map(([name, rgb]) => `--${name}:${rgb.join(" ")}`).join(";");
  return `html:root{${rules(light)}}html:root.dark{${rules(dark)}}`;
}
