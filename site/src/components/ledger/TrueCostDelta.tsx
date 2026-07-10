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

function useCountUp(target: number, run: boolean, reduce: boolean, ms = 800) {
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
  // fires. Jump/animate to the true value.
  useEffect(() => {
    const id = setTimeout(() => animate.current(), 2600);
    return () => clearTimeout(id);
  }, []);

  return value;
}

/**
 * The finale of the ledger, in the Insights language: a stat-card row
 * (Quoted · Not priced · True cost) with a count-up on the hidden figure and a
 * bad-tint trend pill, then a solid-blue horizontal bar comparing the quoted
 * number to what you'll actually pay.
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
  const axisMax = Math.max(likelyHigh, 1);
  const quotedPct = (quotedTHB / axisMax) * 100;
  const truePct = (likelyHigh / axisMax) * 100;

  return (
    <div ref={ref} className="card" style={{ padding: "clamp(1.4rem, 3vw, 2rem)" }}>
      <p className="t-eyebrow" style={{ marginBottom: "1.1rem" }}>
        True-cost delta
      </p>

      {/* Stat-card row */}
      <div style={{ display: "grid", gap: "0.85rem", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
        <div className="stat-card">
          <span className="stat-label">Quoted</span>
          <span className="stat-value">{thb(quotedTHB)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Not priced</span>
          <span className="stat-value" style={{ color: "var(--bad)" }} aria-hidden>
            +{thb(counted)}
          </span>
          <span className="sr-only">At least {thb(missingLowTHB)} not shown in this quote.</span>
          <span className="trend trend-down" style={{ alignSelf: "flex-start" }}>
            up to +{thb(missingHighTHB)}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Likely true cost</span>
          <span className="stat-value" style={{ fontSize: "clamp(1.4rem, 2.6vw, 1.75rem)" }}>
            {thbRange(likelyLow, likelyHigh)}
          </span>
        </div>
      </div>

      {/* Blue bar comparison */}
      <div style={{ marginTop: "1.6rem", display: "grid", gap: "0.9rem" }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
            <span className="t-ui" style={{ color: "var(--ink-secondary)" }}>What the quote shows</span>
          </div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${Math.max(6, quotedPct)}%` }}>
              <span className="bar-value">{thb(quotedTHB)}</span>
            </div>
          </div>
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
            <span className="t-ui" style={{ color: "var(--ink-secondary)" }}>What you&apos;ll likely pay</span>
          </div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${Math.max(6, active ? truePct : quotedPct)}%` }}>
              <span className="bar-value">{thbRange(likelyLow, likelyHigh)}</span>
            </div>
          </div>
        </div>
      </div>

      {assumptions && assumptions.length > 0 && (
        <details style={{ marginTop: "1.2rem" }}>
          <summary className="t-micro" style={{ color: "var(--ink-tertiary)", cursor: "pointer", fontWeight: 500 }}>
            How this estimate is built ({assumptions.length})
          </summary>
          <ul className="t-micro" style={{ color: "var(--ink-secondary)", marginTop: "0.6rem", paddingLeft: "1.1rem", display: "grid", gap: "0.4rem" }}>
            {assumptions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </details>
      )}

      <p className="disclosure" style={{ marginTop: "1.1rem" }}>
        Flagged for your review — not medical or financial advice.
      </p>
    </div>
  );
}
