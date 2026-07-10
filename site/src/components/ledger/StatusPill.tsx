"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ItemStatus } from "@/lib/types";

/**
 * The new "stamp": a status pill. Fades/scales in at 120ms (no rotation, no
 * thud). `MISSING` stays caps for weight; `Vague` / `✓ Specified` sentence case.
 */
export function StatusPill({
  status,
  animate = false,
  delay = 0,
}: {
  status: ItemStatus;
  animate?: boolean;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const cfg =
    status === "missing"
      ? { cls: "pill pill-bad", label: "MISSING", aria: "missing" }
      : status === "vague"
        ? { cls: "pill pill-warn", label: "Vague", aria: "vague" }
        : { cls: "pill pill-good", label: "✓ Specified", aria: "specified" };

  return (
    <motion.span
      className={cfg.cls}
      role="status"
      aria-label={cfg.aria}
      initial={animate && !reduce ? { opacity: 0, scale: 0.9 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={reduce ? { duration: 0 } : { duration: 0.12, delay }}
    >
      {cfg.label}
    </motion.span>
  );
}
