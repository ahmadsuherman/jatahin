"use client";

import { motion } from "framer-motion";
import Link from "@/components/ui/app-link";
import { Icon } from "@/components/ui/icon";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function SupportButton({ compact = false }: { compact?: boolean }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.span
      className="inline-flex shrink-0"
      whileHover={reducedMotion ? undefined : { y: -1 }}
      whileTap={reducedMotion ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.15 }}
    >
      <Link
        href="/traktir-kopi"
        aria-label="Traktir kopi untuk Jatahin"
        title={compact ? "Traktir kopi" : undefined}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-amber/30 bg-amber/10 text-sm font-semibold text-amber transition-colors hover:border-amber/60 hover:bg-amber/15 focus-visible:outline-amber ${compact ? "h-11 w-11" : "px-4 py-2"}`}
      >
        <Icon name="coffee" className="h-5 w-5" />
        {!compact && <span>Traktir kopi</span>}
      </Link>
    </motion.span>
  );
}
