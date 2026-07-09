"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Hand-drawn jade underline under "you" — draws on with the load sequence. */
function JadeUnderline({ delay }: { delay: number }) {
  const reduce = useReducedMotion();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 12"
      preserveAspectRatio="none"
      style={{ position: "absolute", left: "-2%", bottom: "-0.12em", width: "104%", height: "0.4em", overflow: "visible" }}
    >
      <motion.path
        d="M2 8 C 24 3, 44 3, 64 6 C 82 8.5, 100 9, 118 4.5"
        fill="none"
        stroke="var(--jade)"
        strokeWidth={3}
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.6, delay, ease: "easeInOut" }}
      />
    </svg>
  );
}

/** Terracotta strike through "clinics" — draws on 0.4s after the underline. */
function TerracottaStrike({ delay }: { delay: number }) {
  const reduce = useReducedMotion();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 12"
      preserveAspectRatio="none"
      style={{ position: "absolute", left: "-2%", top: "48%", width: "104%", height: "0.4em", overflow: "visible" }}
    >
      <motion.path
        d="M2 7 C 26 4.5, 52 9, 78 5.5 C 96 3.5, 108 7, 118 6"
        fill="none"
        stroke="var(--flag)"
        strokeWidth={3}
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.55, delay, ease: "easeInOut" }}
      />
    </svg>
  );
}

/**
 * The typographic thesis. "you" underlined in jade, "clinics" struck in
 * terracotta — the whole positioning stated as a corrected sentence.
 */
export function HeroHeadline() {
  const reduce = useReducedMotion();
  return (
    <motion.h1
      className="t-display-3xl"
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.5, ease: "easeOut" }}
      style={{ margin: 0 }}
    >
      Paid by{" "}
      <span style={{ position: "relative", whiteSpace: "nowrap", color: "var(--jade)" }}>
        you
        <JadeUnderline delay={0.5} />
      </span>
      .
      <br />
      Never by{" "}
      <span style={{ position: "relative", whiteSpace: "nowrap" }}>
        clinics
        <TerracottaStrike delay={0.9} />
      </span>
      .
    </motion.h1>
  );
}
