"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HeroHeadline } from "./HeroHeadline";
import { Analyzer } from "./Analyzer";

export function HeroSection() {
  const reduce = useReducedMotion();
  return (
    <section
      aria-labelledby="hero-headline"
      style={{ paddingTop: "clamp(2.5rem, 6vw, 5rem)", paddingBottom: "clamp(3rem, 7vw, 6rem)" }}
    >
      <div className="container">
        <motion.p
          className="exhibit-label"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={reduce ? { duration: 0 } : { duration: 0.4 }}
          style={{ marginBottom: "1.6rem" }}
        >
          Exhibit A — The quote
        </motion.p>

        <div id="hero-headline">
          <HeroHeadline />
        </div>

        <motion.p
          className="t-lead"
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.5, delay: 0.25 }}
          style={{ maxWidth: "56ch", marginTop: "1.6rem" }}
        >
          A $42,000 quote at home. A fifth of that in Bangkok — if you can trust the number.
          Drop a quote below and watch it get read, line by line: every implant brand, every
          missing bone graft, every warranty that only says <em>yes</em>.
        </motion.p>

        <div style={{ marginTop: "clamp(2rem, 4vw, 3rem)" }}>
          <Analyzer />
        </div>

        <p className="t-small" style={{ marginTop: "1.4rem", color: "var(--ink-soft)" }}>
          Prefer to look first?{" "}
          <a href="#dossiers" style={{ color: "var(--ink)", textUnderlineOffset: "3px" }}>
            See the sample dossiers
          </a>
          .
        </p>
      </div>
    </section>
  );
}
