"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * The typographic thesis, stated plainly: color emphasis on "you" carries the
 * positioning (the hand-drawn underline and strike are retired). Terminal
 * periods, sentence case.
 */
export function HeroHeadline() {
  const reduce = useReducedMotion();
  return (
    <motion.h1
      className="t-display"
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.4, ease: "easeOut" }}
      style={{ margin: 0, maxWidth: "16ch" }}
    >
      Paid by <span style={{ color: "var(--accent)" }}>you</span>.
      <br />
      Never by clinics.
    </motion.h1>
  );
}
