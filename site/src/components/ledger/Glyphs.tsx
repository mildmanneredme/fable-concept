"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Crisp check glyph in --good (fades in over 150ms). Replaces the jade ring. */
export function CheckGlyph({
  size = 18,
  color = "var(--good)",
  animate = false,
  delay = 0,
}: {
  size?: number;
  color?: string;
  animate?: boolean;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      initial={animate && !reduce ? { opacity: 0, scale: 0.8 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={reduce ? { duration: 0 } : { duration: 0.15, delay }}
      style={{ flex: "0 0 auto" }}
    >
      <path
        d="M5 12.5l4.2 4.2L19 6.8"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}

/** Muted cross glyph in --ink-tertiary — an honest "not verified / not included". */
export function CrossGlyph({
  size = 18,
  color = "var(--ink-tertiary)",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flex: "0 0 auto" }}>
      <path d="M7 7l10 10M17 7L7 17" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
