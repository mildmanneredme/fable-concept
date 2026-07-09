"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface TerracottaStampProps {
  label?: string;
  delay?: number;
  /** slightly smaller stamp for inline use */
  small?: boolean;
}

/**
 * An auditor's rubber stamp. Lands with a fast scale-settle (1.06 → 1.0) and a
 * small random rotation (±0.5°) so no two stamps sit at the same angle — a
 * pressed mark, not a CSS toast. Reduced motion → final state, no bounce.
 */
export function TerracottaStamp({
  label = "NOT SPECIFIED",
  delay = 0,
  small = false,
}: TerracottaStampProps) {
  const reduce = useReducedMotion();
  // Stable per-instance angle in [-0.5°, 0.5°].
  const angle = useMemo(() => (Math.random() - 0.5) * 1, []);

  return (
    <motion.span
      initial={reduce ? false : { scale: 1.06, opacity: 0 }}
      animate={reduce ? { opacity: 1 } : { scale: 1, opacity: 1 }}
      transition={
        reduce
          ? { duration: 0 }
          : { duration: 0.14, delay, ease: [0.34, 1.2, 0.64, 1] }
      }
      style={{
        display: "inline-flex",
        transform: `rotate(${angle}deg)`,
        alignItems: "center",
        gap: "0.35em",
        fontFamily: "var(--font-mono), monospace",
        fontWeight: 600,
        fontSize: small ? "0.6875rem" : "0.75rem",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: "var(--flag)",
        border: "1.5px solid var(--flag)",
        borderRadius: "2px",
        padding: small ? "0.12rem 0.4rem" : "0.2rem 0.55rem",
        lineHeight: 1,
        boxShadow: "inset 0 0 0 2.5px color-mix(in srgb, var(--flag) 12%, transparent)",
        background: "color-mix(in srgb, var(--flag) 6%, transparent)",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </motion.span>
  );
}
