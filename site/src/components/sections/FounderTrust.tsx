"use client";

import { Exhibit } from "@/components/site/Exhibit";
import { BrandGlyph } from "@/components/site/BrandGlyph";
import { CheckGlyph } from "@/components/ledger/Glyphs";

const PLEDGE = [
  "We are paid only by you — never by clinics, and never in commission.",
  "We publish the evidence we verified, and we name what we did not check.",
  "We give you information and coordination. We never diagnose or triage.",
  "In-country vetting is done by licensed local inspectors, not over a webcam.",
];

export function FounderTrust() {
  return (
    <Exhibit
      id="founder"
      label="Independence"
      title="The only advisor on your side of the table."
      lede="Almost every advisor in this market is paid by the clinic they send you to. That is not a flaw in how they work — it is how they are built. We built the opposite."
    >
      <div className="two-up" style={{ alignItems: "stretch" }}>
        <ul style={{ display: "grid", gap: "0", margin: 0, padding: 0, listStyle: "none", alignSelf: "center" }}>
          {PLEDGE.map((p, i) => (
            <li
              key={p}
              style={{
                borderTop: i === 0 ? "none" : "1px solid var(--line)",
                paddingBlock: "1.1rem",
                display: "flex",
                gap: "0.75rem",
                alignItems: "flex-start",
              }}
            >
              <span style={{ flex: "0 0 auto", marginTop: "0.15rem" }}><CheckGlyph size={18} /></span>
              <span className="t-body" style={{ color: "var(--ink)" }}>{p}</span>
            </li>
          ))}
        </ul>

        {/* Gradient panel visual — concentric arcs + the wordmark glyph, large */}
        <div className="gradient-panel" style={{ minHeight: 320, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "clamp(1.6rem, 4vw, 2.4rem)" }}>
          <div style={{ position: "relative", zIndex: 1, display: "flex", justifyContent: "flex-start" }}>
            <BrandGlyph size={72} />
          </div>
          <div style={{ position: "relative", zIndex: 1 }}>
            <p className="t-section-sm" style={{ color: "var(--ink)", margin: 0, maxWidth: "18ch" }}>
              Paid by you. Never by clinics.
            </p>
            <p className="t-small" style={{ color: "var(--ink-secondary)", marginTop: "0.6rem", maxWidth: "34ch" }}>
              One flat fee, published in advance — and not one baht of it comes from a clinic.
            </p>
          </div>
        </div>
      </div>
    </Exhibit>
  );
}
