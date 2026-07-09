"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { thb, thbRange } from "@/lib/format";

interface TrueCostDeltaProps {
  quotedTHB: number;
  missingLowTHB: number;
  missingHighTHB: number;
  /** override in-view trigger (hero staging passes true when it's time) */
  run?: boolean;
  assumptions?: string[];
}

function useCountUp(target: number, run: boolean, reduce: boolean, ms = 1100) {
  const [value, setValue] = useState(reduce ? target : 0);
  const started = useRef(false);

  const animate = useRef(() => {});
  animate.current = () => {
    if (started.current) return;
    started.current = true;
    if (reduce) {
      setValue(target);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setValue(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (run) animate.current();
  }, [run]);

  // Safety net: never leave the figure stuck at 0 if the in-view trigger never
  // fires (e.g. the user lingers elsewhere). Jump/animate to the true value.
  useEffect(() => {
    const id = setTimeout(() => animate.current(), 2600);
    return () => clearTimeout(id);
  }, []);

  return value;
}

/**
 * The finale of the ledger: a Fraunces number that counts up on a raised paper
 * card — the money the quote never mentioned. Sub-line states the thesis:
 * what the quote shows vs. what you'll actually pay.
 */
export function TrueCostDelta({
  quotedTHB,
  missingLowTHB,
  missingHighTHB,
  run,
  assumptions,
}: TrueCostDeltaProps) {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const active = run ?? inView;
  const counted = useCountUp(missingLowTHB, active, reduce);

  const likelyLow = quotedTHB + missingLowTHB;
  const likelyHigh = quotedTHB + missingHighTHB;

  return (
    <div ref={ref} className="paper-raised" style={{ padding: "clamp(1.4rem, 3vw, 2.2rem)" }}>
      <p className="t-eyebrow" style={{ marginBottom: "1rem" }}>
        True-cost delta
      </p>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "1rem", flexWrap: "wrap" }}>
        <span className="font-mono t-small" style={{ color: "var(--ink-soft)" }}>
          The quote shows
        </span>
        <span className="font-mono t-body" style={{ color: "var(--ink)", fontWeight: 500 }}>
          {thb(quotedTHB)}
        </span>
      </div>

      <hr className="hairline" style={{ margin: "0.9rem 0 1.2rem" }} />

      <div style={{ display: "flex", alignItems: "flex-end", gap: "0.4rem", lineHeight: 0.9 }}>
        <span className="font-display" style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)", fontWeight: 460, color: "var(--flag)" }}>
          +
        </span>
        <span
          className="font-display"
          aria-hidden="true"
          style={{ fontSize: "clamp(2.75rem, 8vw, 4.5rem)", fontWeight: 480, color: "var(--flag)", letterSpacing: "-0.02em" }}
        >
          {thb(counted)}
        </span>
      </div>
      {/* Accessible, static value for screen readers */}
      <span className="sr-only-visually" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        At least {thb(missingLowTHB)} not shown in this quote.
      </span>

      <p className="font-mono t-small" style={{ color: "var(--ink-soft)", marginTop: "0.4rem" }}>
        to {thb(missingHighTHB)} — items this quote never priced.
      </p>

      <p className="font-display" style={{ fontSize: "1.125rem", marginTop: "1.3rem", color: "var(--ink)", lineHeight: 1.35 }}>
        What the quote shows vs. what you&apos;ll actually pay.
      </p>

      <div className="paper-card" style={{ marginTop: "1.2rem", padding: "0.9rem 1.1rem", background: "var(--flag-tint)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "1rem", flexWrap: "wrap" }}>
          <span className="font-mono t-small" style={{ color: "var(--ink)" }}>You&apos;ll likely pay</span>
          <span className="font-mono t-body" style={{ color: "var(--flag)", fontWeight: 600 }}>
            {thbRange(likelyLow, likelyHigh)}
          </span>
        </div>
      </div>

      {assumptions && assumptions.length > 0 && (
        <details style={{ marginTop: "1rem" }}>
          <summary className="font-mono t-micro" style={{ color: "var(--ink-faint)", cursor: "pointer" }}>
            How this estimate is built ({assumptions.length})
          </summary>
          <ul className="font-mono t-micro" style={{ color: "var(--ink-soft)", marginTop: "0.6rem", paddingLeft: "1rem", display: "grid", gap: "0.4rem" }}>
            {assumptions.map((a, i) => (
              <li key={i} style={{ listStyle: "square" }}>{a}</li>
            ))}
          </ul>
        </details>
      )}

      <p className="disclosure" style={{ marginTop: "1rem" }}>
        Flagged for your review — not medical or financial advice.
      </p>
    </div>
  );
}
