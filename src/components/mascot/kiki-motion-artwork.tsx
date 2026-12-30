"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { KikiSpoon } from "./kiki-spoon";
import type { KikiMood } from "@/domain/kiki-mood";
import { KikiArtwork } from "./kiki-artwork";

export function KikiMotionArtwork({
  pose,
  biteId,
  className,
}: {
  pose: KikiMood;
  biteId?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const eating = pose === "eating";
  return (
    <KikiArtwork
      pose={pose}
      className={className}
      spoon={
        <motion.g
          data-kiki-spoon
          key={eating ? biteId : "rest"}
          initial={eating && !reduced ? { x: 0, y: 0, rotate: 0 } : false}
          animate={
            eating && !reduced
              ? {
                  x: [0, 26, 26, 0],
                  y: [0, 1, 1, 0],
                  rotate: [0, -7, -7, 0],
                }
              : {
                  x: eating ? 26 : 0,
                  y: eating ? 1 : 0,
                  rotate: eating ? -7 : 0,
                }
          }
          transition={{
            duration: reduced ? 0 : 1.3,
            times: [0, 0.4, 0.7, 1],
            ease: "easeInOut",
          }}
          style={{ transformOrigin: "72px 145px" }}
        >
          <KikiSpoon
            rice={
              <motion.ellipse
                cx="88"
                cy="111"
                rx="7"
                ry="4"
                fill="#FFF0D7"
                stroke="none"
                initial={eating && !reduced ? { opacity: 1 } : false}
                animate={
                  eating && !reduced
                    ? { opacity: [1, 1, 0, 0] }
                    : { opacity: eating ? 0 : 1 }
                }
                transition={{
                  duration: reduced ? 0 : 1.3,
                  times: [0, 0.4, 0.7, 1],
                }}
              />
            }
          />
        </motion.g>
      }
    />
  );
}
