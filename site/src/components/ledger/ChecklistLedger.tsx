"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ChecklistFinding } from "@/lib/types";
import { StatusMark } from "./StatusMark";
import { TerracottaStamp } from "./TerracottaStamp";
import { AmberWavyUnderline } from "./AmberWavyUnderline";
import { MarginaliaNote } from "./MarginaliaNote";

/**
 * The exclusion audit as ledger rows: each checklist item is ticked (jade),
 * queried (amber wavy) or stamped MISSING (terracotta), with the auditor's
 * marginal note tied on by a leader line. `revealCount` drives the staged
 * reveal from the hero; each row's mark draws as it appears.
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
    <ul style={{ display: "grid", gap: "0.15rem", listStyle: "none", margin: 0, padding: 0 }}>
      {shown.map((f, i) => {
        const wash =
          f.status === "missing" ? "var(--flag-tint)" : f.status === "vague" ? "var(--amber-tint)" : "transparent";
        const stampLabel = f.severity === "high" ? "MISSING" : "NOT SPECIFIED";
        return (
          <motion.li
            key={f.item}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.24, ease: "easeOut" }}
            style={{
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: "0.75rem",
              alignItems: "start",
              padding: "0.7rem 0.7rem",
              background: wash,
              borderRadius: "2px",
            }}
          >
            <span style={{ paddingTop: "0.05rem" }}>
              <StatusMark status={f.status} drawn delay={reduce ? 0 : 0.05} />
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.6rem", flexWrap: "wrap", justifyContent: "space-between" }}>
                <span className="t-small" style={{ color: "var(--ink)", fontWeight: 500 }}>
                  {f.status === "vague" ? (
                    <AmberWavyUnderline drawn delay={reduce ? 0 : 0.15}>{f.item}</AmberWavyUnderline>
                  ) : (
                    f.item
                  )}
                </span>
                {f.status === "missing" && <TerracottaStamp label={stampLabel} delay={reduce ? 0 : 0.18} />}
              </div>
              <div style={{ marginTop: "0.4rem" }}>
                <MarginaliaNote severity={f.severity} delay={reduce ? 0 : 0.2}>
                  {f.note}
                </MarginaliaNote>
              </div>
            </div>
          </motion.li>
        );
      })}
    </ul>
  );
}
