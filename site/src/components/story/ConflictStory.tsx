"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * EXHIBIT B — "Who pays your advisor?" (the Conflict).
 *
 * MOUNT POINT ONLY. This is the stacked-poster fallback: four cinematic phases
 * with the scroll-story copy from docs/plans/2026-07-10-asset-plan.md. The real
 * PhaseScrubStory (src/components/story/PhaseScrubStory.tsx) and its generated
 * loops/transitions are wired by the integration agent (B3) — DO NOT integrate
 * here yet. The copy, phase order and CTA below are the contract for that swap.
 */

interface Phase {
  eyebrow: string;
  headline: string;
  sub: string;
  /** flat tonal ground standing in for the AI poster still (no gradients) */
  bg: string;
  ink: string;
  muted: string;
  accent?: string;
}

const PHASES: Phase[] = [
  {
    eyebrow: "Phase 1 — the kitchen table",
    headline: "The quote arrives. $42,000.",
    sub: "For a moment, the kitchen goes quiet.",
    bg: "#212c3a",
    ink: "#f3ede1",
    muted: "#aab4c2",
  },
  {
    eyebrow: "Phase 2 — Bangkok, dawn",
    headline: "Thailand does it for a fifth of the price.",
    sub: "But 8,000 miles is a long way to trust.",
    bg: "#2c2413",
    ink: "#f6ecd6",
    muted: "#cdb488",
  },
  {
    eyebrow: "Phase 3 — the concierge lobby",
    headline: "The “free” advisor is paid 7.5–30% by the clinic they recommend.",
    sub: "Their advice is inventory.",
    bg: "#1a1f28",
    ink: "#efe6da",
    muted: "#9aa2ae",
    accent: "#C24A31",
  },
  {
    eyebrow: "Phase 4 — the patient-side desk",
    headline: "Patientside works for exactly one party: you.",
    sub: "Paid by you. Never by clinics.",
    bg: "#0e2820",
    ink: "#eef1e4",
    muted: "#9dc3ac",
    accent: "#1E7A5F",
  },
];

export function ConflictStory() {
  const reduce = useReducedMotion();
  return (
    <section
      aria-label="Exhibit B — Who pays your advisor?"
      data-story-mount="phase-scrub-story"
      style={{ background: "#0b1119" }}
    >
      {PHASES.map((p, i) => (
        <div
          key={i}
          style={{
            position: "relative",
            minHeight: "min(90vh, 760px)",
            background: p.bg,
            display: "flex",
            alignItems: "flex-end",
            overflow: "hidden",
          }}
        >
          {/* cinematic letterbox bars */}
          <span aria-hidden style={{ position: "absolute", top: 0, left: 0, right: 0, height: "7vh", background: "#0b1119" }} />
          <span aria-hidden style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "7vh", background: "#0b1119" }} />

          <div className="container" style={{ position: "relative", zIndex: 1, paddingBottom: "16vh", paddingTop: "12vh" }}>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-120px" }}
              transition={reduce ? { duration: 0 } : { duration: 0.5, ease: "easeOut" }}
              style={{ maxWidth: "20ch" }}
            >
              <p className="t-eyebrow" style={{ color: p.muted, marginBottom: "1.4rem" }}>
                {p.eyebrow}
              </p>
              <h2
                className="t-display-xl"
                style={{ color: p.ink, maxWidth: "16ch", marginBottom: "1rem", textWrap: "balance" }}
              >
                {p.headline}
              </h2>
              <p className="t-lead" style={{ color: p.muted, maxWidth: "34ch" }}>
                {p.sub}
              </p>

              {p.accent && i === 3 && (
                <div style={{ marginTop: "2rem", display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
                  <a href="#analyzer" className="btn" style={{ background: p.accent, color: "#0b1119", borderColor: p.accent }}>
                    Analyze a quote
                  </a>
                  <span className="font-mono" style={{ color: p.muted, fontSize: "0.75rem", letterSpacing: "0.08em" }}>
                    THE ONLY ADVISOR ON YOUR SIDE OF THE TABLE
                  </span>
                </div>
              )}
            </motion.div>
          </div>

          {i === 0 && (
            <span
              className="font-mono"
              style={{ position: "absolute", top: "8.5vh", right: "1.5rem", zIndex: 2, color: p.muted, fontSize: "0.625rem", letterSpacing: "0.1em", opacity: 0.7 }}
            >
              CINEMATIC SEQUENCE RENDERS HERE
            </span>
          )}
        </div>
      ))}
    </section>
  );
}
