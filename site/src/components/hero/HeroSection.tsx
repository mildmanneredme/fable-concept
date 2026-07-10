"use client";

import { motion, useReducedMotion } from "framer-motion";
import { HeroHeadline } from "./HeroHeadline";
import { Analyzer } from "./Analyzer";

export function HeroSection() {
  const reduce = useReducedMotion();
  return (
    <section
      aria-labelledby="hero-headline"
      style={{ position: "relative", paddingTop: "clamp(2.5rem, 6vw, 4.5rem)", paddingBottom: "clamp(3rem, 7vw, 5rem)" }}
    >
      {/* Soft gradient wash + faint concentric arcs — the only decoration */}
      <span
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(60% 55% at 50% -6%, #eaf0ff 0%, #f6f9ff 42%, #ffffff 74%)",
        }}
      />
      <div className="container" style={{ position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", maxWidth: "48rem", marginInline: "auto" }}>
          <motion.p
            className="t-eyebrow"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 0.4 }}
            style={{ marginBottom: "1.1rem" }}
          >
            True-cost quote analyzer
          </motion.p>

          <div id="hero-headline" style={{ display: "flex", justifyContent: "center" }}>
            <HeroHeadline />
          </div>

          <motion.p
            className="t-lead"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.45, delay: 0.2 }}
            style={{ maxWidth: "52ch", marginInline: "auto", marginTop: "1.3rem" }}
          >
            A $42,000 quote at home. A fifth of that in Bangkok — if you can trust the number.
            Drop a quote below and watch it get read, line by line: every implant brand, every
            missing bone graft, every warranty that only says <em>yes</em>.
          </motion.p>
        </div>

        {/* The analyzer as a framed demo card */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.5, delay: 0.3, ease: "easeOut" }}
          className="card"
          style={{
            marginTop: "clamp(2rem, 4vw, 3rem)",
            borderRadius: "var(--r-modal)",
            padding: "clamp(1.25rem, 3vw, 2rem)",
            maxWidth: "62rem",
            marginInline: "auto",
          }}
        >
          <Analyzer />
        </motion.div>

        <p className="t-small" style={{ marginTop: "1.4rem", textAlign: "center", color: "var(--ink-secondary)" }}>
          Prefer to look first?{" "}
          <a href="#dossiers" style={{ color: "var(--accent)", textUnderlineOffset: "3px", fontWeight: 500 }}>
            See the sample dossiers
          </a>
          .
        </p>
      </div>
    </section>
  );
}
