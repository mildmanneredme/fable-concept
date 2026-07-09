"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { Severity } from "@/lib/types";

interface MarginaliaNoteProps {
  children: React.ReactNode;
  severity?: Severity;
  delay?: number;
  /** show the thin leader line that connects the note back to its row */
  leader?: boolean;
}

const toneFor = (s?: Severity) =>
  s === "high" ? "var(--flag)" : s === "medium" ? "var(--amber)" : "var(--ink-faint)";

/**
 * The auditor's marginal note — Plex Mono, small, in the margin, tied to its row
 * by a thin leader line. Reads like pencil in the wide paper margin.
 */
export function MarginaliaNote({
  children,
  severity,
  delay = 0,
  leader = true,
}: MarginaliaNoteProps) {
  const reduce = useReducedMotion();
  const tone = toneFor(severity);
  return (
    <motion.span
      initial={reduce ? false : { opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.22, delay }}
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: "0.5rem",
        fontFamily: "var(--font-mono), monospace",
        fontSize: "0.75rem",
        lineHeight: 1.35,
        color: "var(--ink-soft)",
      }}
    >
      {leader && (
        <span
          aria-hidden="true"
          style={{
            flex: "0 0 auto",
            width: "1.1rem",
            height: "0.55em",
            borderBottom: "1px dotted var(--ink-faint)",
            borderLeft: `2px solid ${tone}`,
            translate: "0 -0.15em",
          }}
        />
      )}
      <span>{children}</span>
    </motion.span>
  );
}
