"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ConsultationBrief, QuoteAnalysis } from "@/lib/types";
import { getConsultationBrief } from "@/lib/dataSource";

/**
 * "Prepare for the consultation" — document intelligence rendered as a briefing,
 * not a chatbot. Each question is tied to a gap in the analyzed quote; the ones
 * you should insist on carry a "Get it in writing" chip.
 */
export function CopilotPanel({ analysis }: { analysis: QuoteAnalysis }) {
  const reduce = useReducedMotion();
  const [brief, setBrief] = useState<ConsultationBrief | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (loading || brief) return;
    setError(null);
    setLoading(true);
    try {
      setBrief(await getConsultationBrief(analysis));
    } catch {
      setError("The consultation brief is temporarily unavailable — please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ overflow: "hidden" }}>
      {/* Blue quiet header */}
      <div style={{ background: "var(--accent-weak)", padding: "1.1rem 1.4rem", borderBottom: "1px solid var(--line)" }}>
        <p className="t-eyebrow" style={{ color: "var(--accent)", marginBottom: "0.35rem" }}>
          Consultation copilot
        </p>
        <h3 className="t-card-title" style={{ color: "var(--ink)", margin: 0 }}>
          Prepare for the consultation
        </h3>
      </div>

      <div style={{ padding: "clamp(1.3rem, 3vw, 1.8rem)" }}>
        <p className="t-body">
          Walk in with the questions this quote leaves open — each one tied to a
          specific gap, and each marked for whether you should get the answer in
          writing.
        </p>

        {!brief && (
          <div style={{ marginTop: "1.2rem" }}>
            <button type="button" className="btn btn-secondary" onClick={load} disabled={loading}>
              {loading ? "Reading the quote…" : "Build my question list"}
            </button>
            {error && (
              <p className="t-small" role="alert" style={{ marginTop: "0.8rem", color: "var(--bad)" }}>
                {error}
              </p>
            )}
          </div>
        )}

        <AnimatePresence>
          {brief && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.3 }}
              style={{ marginTop: "1.4rem", display: "grid", gap: "1.6rem" }}
            >
              <ol style={{ display: "grid", gap: "0", margin: 0, paddingLeft: 0, listStyle: "none" }}>
                {brief.questions.map((q, i) => (
                  <li
                    key={i}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "auto 1fr",
                      gap: "0.9rem",
                      borderTop: i === 0 ? "none" : "1px solid var(--line)",
                      paddingBlock: "0.9rem",
                    }}
                  >
                    <span
                      className="tnum"
                      style={{ color: "var(--ink-tertiary)", fontSize: "0.8125rem", fontWeight: 600, paddingTop: "0.1rem" }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <div style={{ display: "flex", gap: "0.6rem", alignItems: "baseline", flexWrap: "wrap" }}>
                        <p className="t-small" style={{ color: "var(--ink)", fontWeight: 600, margin: 0 }}>
                          {q.question}
                        </p>
                        {q.demandInWriting && <span className="pill pill-accent">Get it in writing</span>}
                      </div>
                      <p className="t-micro" style={{ color: "var(--ink-secondary)", marginTop: "0.3rem" }}>
                        {q.why}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div>
                <p className="t-eyebrow" style={{ marginBottom: "0.8rem" }}>
                  Plain-English explainers
                </p>
                <dl style={{ display: "grid", gap: "0", margin: 0 }}>
                  {brief.explainers.map((e, i) => (
                    <div key={i} style={{ borderTop: i === 0 ? "none" : "1px solid var(--line)", paddingBlock: "0.8rem" }}>
                      <dt className="t-small" style={{ color: "var(--ink)", fontWeight: 600 }}>{e.term}</dt>
                      <dd className="t-micro" style={{ color: "var(--ink-secondary)", margin: "0.25rem 0 0" }}>{e.plainEnglish}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <p className="disclosure">
                Flagged for your review — not medical or financial advice.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
