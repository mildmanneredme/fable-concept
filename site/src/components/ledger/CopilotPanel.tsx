"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ConsultationBrief, QuoteAnalysis } from "@/lib/types";
import { getConsultationBrief } from "@/lib/dataSource";
import { TerracottaStamp } from "./TerracottaStamp";

/**
 * "Prepare for the consultation" — document intelligence rendered as a briefing,
 * not a chatbot. Each question is tied to a gap in the analyzed quote; the
 * "in writing" ones carry the stamp so you know what to insist on.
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
    <div className="paper-card" style={{ padding: "clamp(1.4rem, 3vw, 2.2rem)" }}>
      <p className="t-eyebrow" style={{ marginBottom: "0.8rem" }}>
        Consultation copilot
      </p>
      <h3 className="t-title" style={{ marginBottom: "0.6rem" }}>
        Prepare for the consultation
      </h3>
      <p className="t-body" style={{ color: "var(--ink-soft)", maxWidth: "56ch" }}>
        Walk in with the questions this quote leaves open — each one tied to a
        specific gap, and each marked for whether you should get the answer in
        writing.
      </p>

      {!brief && (
        <div style={{ marginTop: "1.2rem" }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={load}
            disabled={loading}
          >
            {loading ? "Reading the quote…" : "Build my question list"}
          </button>
          {error && (
            <p className="t-small" role="alert" style={{ marginTop: "0.8rem", color: "var(--flag)" }}>
              {error}
            </p>
          )}
        </div>
      )}

      <AnimatePresence>
        {brief && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.35 }}
            style={{ marginTop: "1.6rem", display: "grid", gap: "1.6rem" }}
          >
            <ol style={{ display: "grid", gap: "1rem", margin: 0, paddingLeft: 0, listStyle: "none", counterReset: "q" }}>
              {brief.questions.map((q, i) => (
                <li
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto 1fr",
                    gap: "0.9rem",
                    borderTop: "1px solid var(--hairline)",
                    paddingTop: "1rem",
                  }}
                >
                  <span className="font-mono" style={{ color: "var(--ink-faint)", fontSize: "0.8125rem", fontVariantNumeric: "tabular-nums" }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <div style={{ display: "flex", gap: "0.6rem", alignItems: "baseline", flexWrap: "wrap" }}>
                      <p className="t-body" style={{ color: "var(--ink)", fontWeight: 500, margin: 0 }}>
                        {q.question}
                      </p>
                      {q.demandInWriting && <TerracottaStamp label="IN WRITING" small />}
                    </div>
                    <p className="t-small" style={{ color: "var(--ink-soft)", marginTop: "0.35rem" }}>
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
              <dl style={{ display: "grid", gap: "0.9rem", margin: 0 }}>
                {brief.explainers.map((e, i) => (
                  <div key={i} style={{ borderTop: "1px solid var(--hairline)", paddingTop: "0.8rem" }}>
                    <dt className="t-body" style={{ color: "var(--ink)", fontWeight: 600 }}>{e.term}</dt>
                    <dd className="t-small" style={{ color: "var(--ink-soft)", margin: "0.25rem 0 0" }}>{e.plainEnglish}</dd>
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
  );
}
