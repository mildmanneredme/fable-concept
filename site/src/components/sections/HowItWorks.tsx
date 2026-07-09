"use client";

import { motion, useReducedMotion } from "framer-motion";
import { JadeCheckRing } from "@/components/ledger/JadeCheckRing";
import { TerracottaStamp } from "@/components/ledger/TerracottaStamp";
import { Exhibit } from "@/components/site/Exhibit";

/** A live UI vignette per step — the real components, not a screenshot. */
function StepVignette({ kind }: { kind: "upload" | "compare" | "navigate" }) {
  if (kind === "upload") {
    return (
      <div className="paper-card" style={{ padding: "1rem", borderStyle: "dashed" }}>
        <p className="font-mono t-micro" style={{ color: "var(--ink-faint)" }}>QUOTE_S2.PDF</p>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.6rem" }} className="font-mono t-small">
          <span style={{ color: "var(--ink)" }}>Implant fixture ×2</span>
          <span style={{ color: "var(--ink)" }}>฿76,000</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.3rem" }} className="font-mono t-small">
          <span style={{ color: "var(--flag)" }}>Brand / material</span>
          <TerracottaStamp label="NOT SPECIFIED" small />
        </div>
      </div>
    );
  }
  if (kind === "compare") {
    return (
      <div className="paper-card" style={{ padding: "1rem" }}>
        {[
          { label: "Bone graft — Siam Smile", ok: true, val: "฿22,000" },
          { label: "Bone graft — Sukhumvit 33", ok: false, val: "missing" },
        ].map((r) => (
          <div key={r.label} style={{ display: "flex", alignItems: "center", gap: "0.6rem", justifyContent: "space-between", padding: "0.35rem 0", background: r.ok ? "transparent" : "var(--flag-tint)", borderRadius: 2, paddingInline: "0.4rem" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }} className="font-mono t-small">
              {r.ok ? <JadeCheckRing size={20} /> : <span style={{ width: 20, height: 20, border: "1.5px dashed var(--flag)", borderRadius: "50%", display: "inline-block" }} />}
              <span style={{ color: "var(--ink)" }}>{r.label}</span>
            </span>
            <span className="font-mono t-small" style={{ color: r.ok ? "var(--ink)" : "var(--flag)" }}>{r.val}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="paper-card" style={{ padding: "1rem" }}>
      <p className="font-mono t-micro" style={{ color: "var(--ink-faint)", marginBottom: "0.7rem" }}>90-DAY AFTERCARE</p>
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        {["Day 0", "Day 10", "Day 90"].map((d, i) => (
          <div key={d} style={{ display: "flex", alignItems: "center", flex: i < 2 ? 1 : "0 0 auto" }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: i === 0 ? "var(--jade)" : "var(--paper-3)", border: "1px solid var(--jade)", flex: "0 0 auto" }} />
            {i < 2 && <span style={{ height: 1, background: "var(--hairline)", flex: 1 }} />}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.4rem" }} className="font-mono t-micro">
        <span style={{ color: "var(--ink-soft)" }}>Surgery</span>
        <span style={{ color: "var(--ink-soft)" }}>Sutures</span>
        <span style={{ color: "var(--ink-soft)" }}>GP pack</span>
      </div>
    </div>
  );
}

const STEPS = [
  {
    n: "01",
    title: "Upload the quote",
    body: "Drop a PDF or a photo of the printed page. Every line item is extracted and read against an exclusion checklist — the brand, the graft, the meds, the warranty.",
    kind: "upload" as const,
  },
  {
    n: "02",
    title: "See the honest comparison",
    body: "Two or three quotes are normalized onto the same procedures. Missing cells turn red. The true-cost delta shows what the cheapest-looking quote will actually cost.",
    kind: "compare" as const,
  },
  {
    n: "03",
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
      letter="C"
      label="How it works"
      title="Three steps, one side of the table."
      lede="No dashboard to learn. The whole product is a document being read carefully, with you."
    >
      <div style={{ display: "grid", gap: "1.5rem" }}>
        {STEPS.map((s, i) => (
          <motion.div
            key={s.n}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={reduce ? { duration: 0 } : { duration: 0.4, delay: i * 0.05 }}
            className="how-row"
            style={{
              display: "grid",
              gap: "1.5rem",
              gridTemplateColumns: "1fr",
              alignItems: "center",
              borderTop: "1px solid var(--hairline)",
              paddingTop: "1.8rem",
            }}
          >
            <div style={{ display: "flex", gap: "1.2rem", alignItems: "baseline" }}>
              <span className="font-display" style={{ fontSize: "2rem", color: "var(--ink-faint)", fontWeight: 420 }}>{s.n}</span>
              <div>
                <h3 className="t-display-md" style={{ margin: 0 }}>{s.title}</h3>
                <p className="t-body" style={{ color: "var(--ink-soft)", marginTop: "0.6rem", maxWidth: "48ch" }}>{s.body}</p>
              </div>
            </div>
            <StepVignette kind={s.kind} />
          </motion.div>
        ))}
      </div>
    </Exhibit>
  );
}
