"use client";

import { useSyncExternalStore } from "react";
import { useAppearance } from "./appearance-store";

const query = "(prefers-reduced-motion: reduce)";
function subscribe(change: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}
function snapshot() {
  return window.matchMedia(query).matches;
}
function serverSnapshot() {
  return true;
}

export function useReducedMotion() {
  const { appearance } = useAppearance();
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot) || appearance.calm;
}
