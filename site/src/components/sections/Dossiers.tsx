"use client";

import { motion, useReducedMotion } from "framer-motion";
import { getDossiers } from "@/lib/dataSource";
import type { Dossier } from "@/lib/uiTypes";
import { CheckGlyph, CrossGlyph } from "@/components/ledger/Glyphs";
import { Exhibit } from "@/components/site/Exhibit";

function FreshnessBadge({ text }: { text: string }) {
  const awaiting = /awaiting/i.test(text);
  return (
    <span className={`pill ${awaiting ? "pill-warn" : "pill-neutral"}`}>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
        <path d="M12 7.5V12l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {text}
    </span>
  );
}

function DossierCard({ d }: { d: Dossier }) {
  const monogram = d.clinicName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <article className="card" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {/* header band (gradient panel stands in for editorial photography) */}
      <div
        className="gradient-panel"
        style={{ borderRadius: 0, borderLeft: 0, borderRight: 0, borderTop: 0, padding: "1.3rem 1.4rem 1.1rem" }}
      >
        <div style={{ position: "relative", zIndex: 1, display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.8rem" }}>
          <span
            aria-hidden
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 46,
              height: 46,
              borderRadius: 12,
              background: "var(--bg)",
              border: "1px solid var(--line)",
              fontSize: "1.05rem",
              fontWeight: 700,
              color: "var(--accent)",
              letterSpacing: "-0.02em",
            }}
          >
            {monogram}
          </span>
          <FreshnessBadge text={d.freshnessBadge} />
        </div>
      </div>

      <div style={{ padding: "1.3rem 1.4rem 0" }}>
        <h3 className="t-card-title" style={{ color: "var(--ink)", margin: 0 }}>{d.clinicName}</h3>
        <p className="t-small" style={{ color: "var(--ink-tertiary)", marginTop: "0.15rem" }}>{d.city}</p>
      </div>

      <div style={{ padding: "1.3rem 1.4rem", display: "grid", gap: "1.4rem" }}>
        <div>
          <p className="t-eyebrow" style={{ marginBottom: "0.6rem" }}>Materials documented</p>
          <dl style={{ display: "grid", gap: "0.4rem", margin: 0 }}>
            {d.materials.map((m) => (
              <div key={m.label} style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }} className="t-small">
                <dt style={{ color: "var(--ink-secondary)" }}>{m.label}</dt>
                <dd style={{ margin: 0, color: "var(--ink)", textAlign: "right", fontWeight: 500 }}>{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <p className="t-eyebrow" style={{ marginBottom: "0.6rem" }}>Verification evidence</p>
          <ul style={{ display: "grid", gap: "0.55rem", margin: 0, padding: 0, listStyle: "none" }}>
            {d.verified.map((v) => (
              <li key={v} style={{ display: "flex", gap: "0.55rem", alignItems: "flex-start" }}>
                <span style={{ flex: "0 0 auto", marginTop: "0.1rem" }}><CheckGlyph size={16} /></span>
                <span className="t-small" style={{ color: "var(--ink)" }}>{v}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="t-eyebrow" style={{ marginBottom: "0.6rem" }}>Not yet verified</p>
          <ul style={{ display: "grid", gap: "0.55rem", margin: 0, padding: 0, listStyle: "none" }}>
            {d.notVerified.map((v) => (
              <li key={v} style={{ display: "flex", gap: "0.55rem", alignItems: "flex-start" }}>
                <span style={{ flex: "0 0 auto", marginTop: "0.1rem" }}><CrossGlyph size={16} /></span>
                <span className="t-small" style={{ color: "var(--ink-secondary)" }}>{v}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="disclosure" style={{ padding: "0 1.4rem 1.3rem", marginTop: "auto" }}>
        Sample data. Fictional clinic for demonstration.
      </p>
    </article>
  );
}

export function Dossiers() {
  const reduce = useReducedMotion();
  const dossiers = getDossiers();
  return (
    <Exhibit
      id="dossiers"
      label="Verified dossiers"
      title="We publish what we checked — and what we didn't."
      lede="Every dossier lists the documents we sighted and the materials confirmed in writing. It also lists what we have not verified. An honest file admits its own gaps."
    >
      <motion.div
        className="card-grid card-grid-3"
        initial={reduce ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.3 }}
      >
        {dossiers.map((d) => (
          <DossierCard key={d.id} d={d} />
        ))}
      </motion.div>
    </Exhibit>
  );
}
