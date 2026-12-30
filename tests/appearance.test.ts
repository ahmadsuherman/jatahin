import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  appearanceCss, BACKGROUNDS, basePalette, buildPalette, COLORS, contrastRatio, defaultAppearance, parseAppearance, type Palette,
} from "../src/domain/appearance";

test("salinan warna bawaan sama dengan globals.css", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  for (const [mode, selector] of [["light", ":root {"], ["dark", ".dark {"]] as const) {
    const start = css.indexOf(selector);
    const block = css.slice(start, css.indexOf("}", start));
    for (const [name, rgb] of Object.entries(basePalette[mode]))
      assert.ok(block.includes(`--${name}: ${rgb.join(" ")};`), `${mode} --${name}`);
  }
});

test("tampilan bawaan tidak mengubah warna apa pun", () => {
  assert.equal(appearanceCss(defaultAppearance), "");
  assert.match(appearanceCss({ ...defaultAppearance, color: "biru" }), /^html:root\{--canvas:243 240 232;.*\}html:root\.dark\{/);
});

test("teks tetap terbaca untuk semua warna, latar, dan mode", () => {
  const hue = (h: number) => {
    const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
    return `#${[f(0), f(8), f(4)].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
  };
  const colors = [...COLORS.map((color) => color.id), ...Array.from({ length: 24 }, (_, index) => hue(index * 15)), "#ffffff", "#000000"];
  const pairs: [string, string, number][] = [
    ["accent", "canvas", 4.5], ["ink", "canvas", 7], ["ink", "surface", 7], ["muted", "canvas", 4.5], ["hero-ink", "hero", 7], ["hero-muted", "hero", 4.5],
  ];
  for (const color of colors)
    for (const { id: background } of BACKGROUNDS)
      for (const contrast of [false, true]) {
        const palettes: Record<string, Palette> = buildPalette({ color, background, contrast });
        for (const [mode, palette] of Object.entries(palettes))
          for (const [text, behind, minimum] of pairs) {
            const ratio = contrastRatio(palette[text], palette[behind]);
            assert.ok(ratio >= minimum, `${color} ${background} ${mode} ${text}/${behind} ${ratio.toFixed(2)}`);
          }
      }
});

test("pilihan tersimpan yang rusak kembali ke bawaan", () => {
  for (const raw of [null, "", "rusak", "null", "[]", '{"color":"red;}","font":"comic","calm":"ya"}'])
    assert.deepEqual(parseAppearance(raw), defaultAppearance);
  assert.deepEqual(parseAppearance('{"color":"#12ab9f","size":"besar","haptics":false}'), { ...defaultAppearance, color: "#12ab9f", size: "besar", haptics: false });
});
