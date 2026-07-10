import { PhaseScrubStory, type StoryPhase, type StoryTransition } from "./PhaseScrubStory";

/**
 * EXHIBIT B — "Who pays your advisor?" (the Conflict).
 *
 * The real scroll story: four cinematic phases resting on ambient loops, morphing
 * via scroll-scrubbed AVIF frame sequences (from the scroll-story skill assets in
 * public/story/). Copy overlays are restyled to the brand system; the phase-4 CTA
 * scrolls to the hero analyzer. Effects-off / reduced-motion falls back to the
 * four posters stacked with this same copy (handled inside PhaseScrubStory).
 *
 * Server-rendered so all copy is in the initial HTML.
 */

interface PhaseCopy {
  eyebrow: string;
  headline: string;
  sub: string;
}

const COPY: PhaseCopy[] = [
  {
    eyebrow: "The kitchen table",
    headline: "The quote arrives. $42,000.",
    sub: "For a moment, the kitchen goes quiet.",
  },
  {
    eyebrow: "Bangkok, dawn",
    headline: "Thailand does it for a fifth of the price.",
    sub: "But 8,000 miles is a long way to trust.",
  },
  {
    eyebrow: "The concierge lobby",
    headline: "The “free” advisor is paid 7.5–30% by the clinic they recommend.",
    sub: "Their advice is inventory.",
  },
  {
    eyebrow: "The patient-side desk",
    headline: "Patientside works for exactly one party: you.",
    sub: "Paid by you. Never by clinics.",
  },
];

/** Copy set above the framed cinematic card, dark on white — no scrim. */
function PhaseOverlay({ p, isLast }: { p: PhaseCopy; isLast: boolean }) {
  return (
    <div style={{ maxWidth: "40rem" }}>
      <p className="t-eyebrow" style={{ marginBottom: "0.8rem" }}>
        {p.eyebrow}
      </p>
      <h2 className="t-section" style={{ color: "var(--ink)", maxWidth: "20ch", marginBottom: "0.7rem", textWrap: "balance" }}>
        {p.headline}
      </h2>
      <p className="t-lead" style={{ maxWidth: "40ch" }}>
        {p.sub}
      </p>

      {isLast && (
        <div style={{ marginTop: "1.4rem", display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
          <a href="#analyzer" className="btn btn-primary" style={{ pointerEvents: "auto" }}>
            Analyze a quote →
          </a>
          <span className="t-small" style={{ color: "var(--ink-tertiary)" }}>
            The only advisor on your side of the table.
          </span>
        </div>
      )}
    </div>
  );
}

const phases: StoryPhase[] = COPY.map((p, i) => ({
  loopSrc: `/story/loops/loop-${i + 1}.mp4`,
  poster: `/story/posters/${i + 1}.avif`,
  content: <PhaseOverlay p={p} isLast={i === COPY.length - 1} />,
}));

// One transition per gap between phases: trans-1 (P1→P2), trans-2 (P2→P3),
// trans-3 (P3→P4). 50 AVIF frames each, numbered frame_001..frame_050.
const transitions: StoryTransition[] = [1, 2, 3].map((n) => ({
  desktopBase: `/story/trans-${n}/desktop`,
  mobileBase: `/story/trans-${n}/mobile`,
  frameCount: 50,
}));

export function ConflictStory() {
  return (
    <section aria-label="Exhibit B — Who pays your advisor?" data-story-mount="phase-scrub-story">
      <PhaseScrubStory phases={phases} transitions={transitions} />
    </section>
  );
}
