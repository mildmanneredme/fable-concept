"use client";

import { Exhibit } from "@/components/site/Exhibit";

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
      letter="I"
      label="Independence"
      title="The only advisor on your side of the table."
      lede="Almost every advisor in this market is paid by the clinic they send you to. That is not a flaw in how they work — it is how they are built. We built the opposite."
    >
      <div className="two-up" style={{ alignItems: "start" }}>
        <ul style={{ display: "grid", gap: "1.2rem", margin: 0, padding: 0, listStyle: "none" }}>
          {PLEDGE.map((p) => (
            <li key={p} style={{ borderTop: "1px solid var(--hairline)", paddingTop: "1.1rem", display: "flex", gap: "0.9rem" }}>
              <span aria-hidden className="font-mono" style={{ color: "var(--jade)", fontSize: "0.9rem", flex: "0 0 auto" }}>—</span>
              <span className="t-body" style={{ color: "var(--ink)" }}>{p}</span>
            </li>
          ))}
        </ul>

        {/* Editorial desk motif — no fabricated founder portrait */}
        <div className="paper-card" style={{ padding: "clamp(1.4rem, 3vw, 2rem)" }}>
          <p className="t-eyebrow" style={{ marginBottom: "1rem" }}>On the desk</p>
          <dl style={{ display: "grid", gap: "0.9rem", margin: 0 }}>
            {[
              ["A linen-bound dossier", "opened to a jade ribbon bookmark"],
              ["Reading glasses", "folded on the page"],
              ["A cup of tea", "gone cold, twice re-read"],
              ["No brochures", "there is nothing here to sell you"],
            ].map(([a, b]) => (
              <div key={a} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", borderTop: "1px solid var(--hairline)", paddingTop: "0.7rem" }}>
                <dt className="t-body" style={{ color: "var(--ink)", fontWeight: 500 }}>{a}</dt>
                <dd className="t-small" style={{ margin: 0, color: "var(--ink-soft)", textAlign: "right", maxWidth: "22ch" }}>{b}</dd>
              </div>
            ))}
          </dl>
          <p className="disclosure" style={{ marginTop: "1.4rem" }}>
            Editorial description, not a photograph. This is a concept demonstration.
          </p>
        </div>
      </div>
    </Exhibit>
  );
}
