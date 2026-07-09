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
  ink: string;
  muted: string;
  accent?: string;
}

const COPY: PhaseCopy[] = [
  {
    eyebrow: "Phase 1 — the kitchen table",
    headline: "The quote arrives. $42,000.",
    sub: "For a moment, the kitchen goes quiet.",
    ink: "#f3ede1",
    muted: "#c3ccd8",
  },
  {
    eyebrow: "Phase 2 — Bangkok, dawn",
    headline: "Thailand does it for a fifth of the price.",
    sub: "But 8,000 miles is a long way to trust.",
    ink: "#f6ecd6",
    muted: "#d8c39b",
  },
  {
    eyebrow: "Phase 3 — the concierge lobby",
    headline: "The “free” advisor is paid 7.5–30% by the clinic they recommend.",
    sub: "Their advice is inventory.",
    ink: "#efe6da",
    muted: "#b6bcc6",
    accent: "#C24A31",
  },
  {
    eyebrow: "Phase 4 — the patient-side desk",
    headline: "Patientside works for exactly one party: you.",
    sub: "Paid by you. Never by clinics.",
    ink: "#eef1e4",
    muted: "#a9cbb7",
    accent: "#1E7A5F",
  },
];

/** Copy overlaid on a cinematic frame; a neutral ink-navy scrim keeps text
 *  legible over the video (functional legibility treatment, not decorative). */
function PhaseOverlay({ p, isLast }: { p: PhaseCopy; isLast: boolean }) {
  return (
    <>
      <span
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to top, rgba(11,17,25,0.84) 0%, rgba(11,17,25,0.42) 34%, rgba(11,17,25,0) 64%)",
        }}
      />
      <div
        className="container"
        style={{
          position: "relative",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          paddingBottom: "13vh",
          paddingTop: "12vh",
        }}
      >
        <div style={{ maxWidth: "44rem" }}>
          <p className="t-eyebrow" style={{ color: p.muted, marginBottom: "1.2rem" }}>
            {p.eyebrow}
          </p>
          <h2
            className="t-display-xl"
            style={{ color: p.ink, maxWidth: "18ch", marginBottom: "1rem", textWrap: "balance" }}
          >
            {p.headline}
          </h2>
          <p className="t-lead" style={{ color: p.muted, maxWidth: "36ch" }}>
            {p.sub}
          </p>

          {isLast && (
            <div
              style={{
                marginTop: "2rem",
                display: "flex",
                gap: "1rem",
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <a
                href="#analyzer"
                className="btn"
                style={{ pointerEvents: "auto", background: p.accent, color: "#0b1119", borderColor: p.accent }}
              >
                Analyze a quote
              </a>
              <span
                className="font-mono"
                style={{ color: p.muted, fontSize: "0.75rem", letterSpacing: "0.08em" }}
              >
                THE ONLY ADVISOR ON YOUR SIDE OF THE TABLE
              </span>
            </div>
          )}
        </div>
      </div>
    </>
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
