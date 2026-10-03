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
      },
      maxWidth: { app: "420px" },
      borderRadius: { panel: "1.75rem" },
      boxShadow: { glass: "0 12px 48px -24px rgba(25,58,50,.18)" },
    },
  },
  plugins: [],
} satisfies Config;
