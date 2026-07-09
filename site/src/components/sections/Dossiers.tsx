"use client";

import { motion, useReducedMotion } from "framer-motion";
import { getDossiers } from "@/lib/dataSource";
import type { Dossier } from "@/lib/uiTypes";
import { JadeCheckRing } from "@/components/ledger/JadeCheckRing";
import { Exhibit } from "@/components/site/Exhibit";

function FreshnessBadge({ text }: { text: string }) {
  const awaiting = /awaiting/i.test(text);
  return (
    <span
      className="font-mono"
      style={{
        fontSize: "0.625rem",
        letterSpacing: "0.08em",
        padding: "0.22rem 0.5rem",
        borderRadius: "2px",
        border: `1px solid ${awaiting ? "color-mix(in srgb, var(--amber) 50%, transparent)" : "color-mix(in srgb, var(--jade) 45%, transparent)"}`,
        color: awaiting ? "var(--amber)" : "var(--jade)",
        background: awaiting ? "var(--amber-tint)" : "var(--jade-tint)",
        whiteSpace: "nowrap",
      }}
    >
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
    <article className="paper-card" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {/* spec-sheet header (typographic stand-in for editorial photography) */}
      <div style={{ background: "var(--paper-3)", padding: "1.4rem 1.4rem 1.1rem", borderBottom: "1px solid var(--hairline)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.8rem" }}>
          <span className="font-display" aria-hidden style={{ fontSize: "2.4rem", lineHeight: 1, color: "var(--ink-soft)", fontWeight: 440 }}>
            {monogram}
          </span>
          <FreshnessBadge text={d.freshnessBadge} />
        </div>
        <h3 className="t-title" style={{ marginTop: "1rem", marginBottom: "0.2rem" }}>{d.clinicName}</h3>
        <p className="font-mono t-micro" style={{ color: "var(--ink-faint)" }}>{d.city}</p>
      </div>

      <div style={{ padding: "1.4rem", display: "grid", gap: "1.4rem" }}>
        <div>
          <p className="t-eyebrow" style={{ marginBottom: "0.7rem" }}>Materials documented</p>
          <dl style={{ display: "grid", gap: "0.4rem", margin: 0 }}>
            {d.materials.map((m) => (
              <div key={m.label} style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }} className="font-mono t-small">
                <dt style={{ color: "var(--ink-faint)" }}>{m.label}</dt>
                <dd style={{ margin: 0, color: "var(--ink)", textAlign: "right" }}>{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <p className="t-eyebrow" style={{ marginBottom: "0.7rem" }}>Verification evidence</p>
          <ul style={{ display: "grid", gap: "0.6rem", margin: 0, padding: 0, listStyle: "none" }}>
            {d.verified.map((v) => (
              <li key={v} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start" }}>
                <span style={{ flex: "0 0 auto", marginTop: "0.05rem" }}><JadeCheckRing size={20} /></span>
                <span className="t-small" style={{ color: "var(--ink)" }}>{v}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="t-eyebrow" style={{ marginBottom: "0.7rem" }}>Not yet verified</p>
          <ul style={{ display: "grid", gap: "0.5rem", margin: 0, padding: 0, listStyle: "none" }}>
            {d.notVerified.map((v) => (
              <li key={v} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start" }}>
                <span aria-hidden style={{ flex: "0 0 auto", width: 20, height: 20, border: "1.5px dashed var(--ink-faint)", borderRadius: "50%", display: "inline-block", marginTop: "0.05rem" }} />
                <span className="t-small" style={{ color: "var(--ink-soft)" }}>{v}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="disclosure" style={{ padding: "0 1.4rem 1.3rem" }}>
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
      letter="E"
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
