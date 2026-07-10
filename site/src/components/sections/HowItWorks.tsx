"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CheckGlyph } from "@/components/ledger/Glyphs";
import { Exhibit } from "@/components/site/Exhibit";

/** A live UI vignette per step — the real component language, not a screenshot. */
function StepVignette({ kind }: { kind: "upload" | "compare" | "navigate" }) {
  if (kind === "upload") {
    return (
      <div className="panel-subtle" style={{ padding: "1rem 1.1rem" }}>
        <p className="t-micro" style={{ color: "var(--ink-tertiary)", fontWeight: 500 }}>quote-s2.pdf</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.7rem" }} className="t-small">
          <span style={{ color: "var(--ink)", fontWeight: 500 }}>Implant fixture ×2</span>
          <span className="tnum" style={{ color: "var(--ink)", fontWeight: 600 }}>฿76,000</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.5rem" }} className="t-small">
          <span style={{ color: "var(--ink-secondary)" }}>Brand / material</span>
          <span className="pill pill-bad">MISSING</span>
        </div>
      </div>
    );
  }
  if (kind === "compare") {
    return (
      <div className="panel-subtle" style={{ padding: "0.6rem 0.9rem" }}>
        {[
          { label: "Bone graft — Siam Smile", ok: true, val: "฿22,000" },
          { label: "Bone graft — Sukhumvit 33", ok: false, val: "missing" },
        ].map((r) => (
          <div
            key={r.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              justifyContent: "space-between",
              padding: "0.45rem 0.5rem",
              background: r.ok ? "transparent" : "var(--bad-tint)",
              borderRadius: 8,
            }}
            className="t-small"
          >
            <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {r.ok ? <CheckGlyph size={16} /> : <span className="pill pill-bad">MISSING</span>}
              <span style={{ color: "var(--ink)" }}>{r.label}</span>
            </span>
            <span className="tnum" style={{ color: r.ok ? "var(--ink)" : "var(--bad)", fontWeight: r.ok ? 600 : 600 }}>{r.val}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="panel-subtle" style={{ padding: "1rem 1.1rem" }}>
      <p className="t-micro" style={{ color: "var(--ink-tertiary)", fontWeight: 500, marginBottom: "0.8rem" }}>90-day aftercare</p>
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        {["Day 0", "Day 10", "Day 90"].map((d, i) => (
          <div key={d} style={{ display: "flex", alignItems: "center", flex: i < 2 ? 1 : "0 0 auto" }}>
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: i === 0 ? "var(--accent)" : "var(--bg)",
                border: `1.5px solid ${i === 0 ? "var(--accent)" : "var(--line)"}`,
                flex: "0 0 auto",
              }}
            />
            {i < 2 && <span style={{ height: 2, borderTop: "2px dotted var(--line)", flex: 1 }} />}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.5rem" }} className="t-micro">
        <span style={{ color: "var(--ink-secondary)" }}>Surgery</span>
        <span style={{ color: "var(--ink-secondary)" }}>Sutures</span>
        <span style={{ color: "var(--ink-secondary)" }}>GP pack</span>
      </div>
    </div>
  );
}

const STEPS = [
  {
    n: 1,
    title: "Upload the quote",
    body: "Drop a PDF or a photo of the printed page. Every line item is extracted and read against an exclusion checklist — the brand, the graft, the meds, the warranty.",
    kind: "upload" as const,
  },
  {
    n: 2,
    title: "See the honest comparison",
    body: "Two or three quotes are normalized onto the same procedures. Missing cells turn red. The true-cost delta shows what the cheapest-looking quote will actually cost.",
    kind: "compare" as const,
  },
  {
    n: 3,
    title: "Travel with a navigator",
    body: "Verified clinic dossiers, a consultation question list, and a 90-day aftercare bridge with a GP-ready record pack. One flat fee, paid by you.",
    kind: "navigate" as const,
  },
];

export function HowItWorks() {
  const reduce = useReducedMotion();
  return (
    <Exhibit
      id="how"
      label="How it works"
      title="Three steps, one side of the table."
      lede="No dashboard to learn. The whole product is a document being read carefully, with you."
    >
      <div style={{ display: "grid", gap: "0" }}>
        {STEPS.map((s, i) => (
          <motion.div
            key={s.n}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={reduce ? { duration: 0 } : { duration: 0.35, delay: i * 0.05 }}
            style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "1.2rem" }}
          >
            {/* Stepper rail */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span className="step-circle is-active">{s.n}</span>
              {i < STEPS.length - 1 && (
                <span style={{ flex: 1, borderLeft: "2px dotted var(--line)", width: 0, minHeight: 24, marginBlock: "0.4rem" }} />
              )}
            </div>

            {/* Step card */}
            <div className="how-row" style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.3rem", alignItems: "center", paddingBottom: i < STEPS.length - 1 ? "2rem" : 0 }}>
              <div>
                <h3 className="t-card-title" style={{ margin: 0, color: "var(--ink)", fontSize: "1.25rem" }}>{s.title}</h3>
                <p className="t-body" style={{ marginTop: "0.5rem", maxWidth: "48ch" }}>{s.body}</p>
              </div>
              <StepVignette kind={s.kind} />
            </div>
          </motion.div>
        ))}
      </div>
    </Exhibit>
  );
}
