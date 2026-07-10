"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ChecklistFinding } from "@/lib/types";
import { StatusPill } from "./StatusPill";

/**
 * The exclusion audit as a clean checklist card: each item carries a status
 * pill (✓ Specified / Vague / MISSING) and the auditor's note as a
 * secondary-text line beneath. `revealCount` drives the staged reveal; each
 * pill scales in at 120ms.
 */
export function ChecklistLedger({
  findings,
  revealCount,
}: {
  findings: ChecklistFinding[];
  revealCount: number;
}) {
  const reduce = useReducedMotion();
  const shown = findings.slice(0, Math.max(0, revealCount));

  return (
    <div className="card" style={{ padding: "0.4rem 1rem" }}>
      <ul style={{ display: "grid", listStyle: "none", margin: 0, padding: 0 }}>
        {shown.map((f, i) => (
          <motion.li
            key={f.item}
            initial={reduce ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.18, ease: "easeOut" }}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: "0.75rem 1rem",
              alignItems: "start",
              padding: "0.85rem 0",
              borderTop: i === 0 ? "none" : "1px solid var(--line)",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <span className="t-small" style={{ color: "var(--ink)", fontWeight: 500 }}>
                {f.item}
              </span>
              {f.note && (
                <span
                  className="t-micro"
                  style={{
                    display: "block",
                    color: f.status === "missing" ? "var(--bad)" : "var(--ink-tertiary)",
                    marginTop: "0.25rem",
                  }}
                >
                  {f.note}
                </span>
              )}
            </div>
            <StatusPill status={f.status} animate={!reduce} />
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
