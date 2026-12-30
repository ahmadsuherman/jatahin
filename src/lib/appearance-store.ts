"use client";

import { useSyncExternalStore } from "react";
import { appearanceCss, defaultAppearance, parseAppearance, type Appearance } from "@/domain/appearance";
import { brand } from "@/lib/brand";

export type ThemeMode = "terang" | "gelap" | "perangkat";
interface State { appearance: Appearance; mode: ThemeMode; dark: boolean }

const serverState: State = { appearance: defaultAppearance, mode: "perangkat", dark: false };
const listeners = new Set<() => void>();
let state: State | null = null;

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
}
const deviceDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

function load(): State {
  const saved = read(brand.themeKey);
  const mode = saved === "dark" ? "gelap" : saved === "light" ? "terang" : "perangkat";
  return {
    appearance: parseAppearance(read(brand.appearanceKey)),
    mode,
    dark: mode === "perangkat" ? deviceDark() : mode === "gelap",
  };
}

/** Menerapkan ke dokumen. Skrip di layout melakukan hal yang sama sebelum halaman tergambar. */
function apply({ appearance, dark }: State) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.dataset.font = appearance.font;
  root.dataset.size = appearance.size;
  root.dataset.corner = appearance.corner;
  root.toggleAttribute("data-calm", appearance.calm);
  root.toggleAttribute("data-plain", !appearance.festive);
  const css = appearanceCss(appearance);
  let style = document.getElementById(brand.appearanceKey);
  if (!style && css) {
    style = document.createElement("style");
    style.id = brand.appearanceKey;
    document.head.append(style);
  }
  if (style && style.textContent !== css) style.textContent = css;
}

function commit(next: State) {
  state = next;
  apply(next);
  listeners.forEach((listener) => listener());
}
const snapshot = () => (state ??= load());

export function setAppearance(change: Partial<Appearance>) {
  const current = snapshot();
  const appearance = { ...current.appearance, ...change };
  // CSS ikut disimpan agar skrip awal tidak perlu menghitung warna.
  write(brand.appearanceKey, JSON.stringify({ ...appearance, css: appearanceCss(appearance) }));
  commit({ ...current, appearance });
}

export function setThemeMode(mode: ThemeMode) {
  write(brand.themeKey, mode === "perangkat" ? null : mode === "gelap" ? "dark" : "light");
  write(brand.legacyThemeKey, null);
  commit({ ...snapshot(), mode, dark: mode === "perangkat" ? deviceDark() : mode === "gelap" });
}

export function resetAppearance() {
  write(brand.appearanceKey, null);
  write(brand.themeKey, null);
  write(brand.legacyThemeKey, null);
  commit(load());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Mengikuti perubahan tema perangkat dan perubahan dari tab lain. */
export function watchAppearance() {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onDevice = () => {
    if (snapshot().mode === "perangkat") commit({ ...snapshot(), dark: media.matches });
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === brand.themeKey || event.key === brand.appearanceKey) commit(load());
  };
  apply(snapshot());
  media.addEventListener("change", onDevice);
  window.addEventListener("storage", onStorage);
  return () => {
    media.removeEventListener("change", onDevice);
    window.removeEventListener("storage", onStorage);
  };
}

export function useAppearance() {
  return useSyncExternalStore(subscribe, snapshot, () => serverState);
}

/** Getaran singkat, jika perangkat mendukung dan tidak dimatikan di Tampilan. */
export function tapHaptic(duration: number) {
  if (snapshot().appearance.haptics) navigator.vibrate?.(duration);
}
