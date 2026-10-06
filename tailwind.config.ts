import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-inter)", "Arial", "sans-serif"] },
      colors: {
        mascot: "#ED963E",
        "mascot-cream": "#FFF0D7",
        "mascot-stripe": "#C8682D",
        canvas: "rgb(var(--canvas) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        amber: "rgb(var(--amber) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        danger: "rgb(var(--danger) / <alpha-value>)",
        dock: "rgb(var(--dock) / <alpha-value>)",
        "dock-highlight": "rgb(var(--dock-highlight) / <alpha-value>)",
        "dock-tint": "rgb(var(--dock-tint) / <alpha-value>)",
        "dock-edge": "rgb(var(--dock-edge) / <alpha-value>)",
      },
      maxWidth: { app: "420px" },
      borderRadius: { panel: "1.75rem", dock: "2rem", "dock-tab": "1.5rem" },
      backdropBlur: { dock: "22px" },
      boxShadow: {
        glass: "0 12px 48px -24px rgba(25,58,50,.18)",
        dock: "0 12px 36px -14px rgb(var(--line) / .24), inset 0 1px 0 rgb(var(--dock-highlight) / .7), inset 0 -1px 0 rgb(var(--dock-highlight) / .12)",
        "dock-button": "0 6px 14px -6px rgb(var(--accent) / .55), inset 0 1px 0 rgb(var(--dock-highlight) / .35)",
      },
    },
  },
  plugins: [],
} satisfies Config;
