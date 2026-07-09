"use client";

import type { QuoteComparison, ItemStatus } from "@/lib/types";
import { thb } from "@/lib/format";
import { TerracottaStamp } from "./TerracottaStamp";

const washFor = (s: ItemStatus) =>
  s === "missing" ? "var(--flag-tint)" : s === "vague" ? "var(--amber-tint)" : "transparent";
const markFor = (s: ItemStatus) =>
  s === "missing" ? "var(--flag)" : s === "vague" ? "var(--amber)" : "var(--jade)";

/**
 * The multi-quote comparison as the centerpiece: normalized procedure rows,
 * one column per quote, red missing cells. Horizontal scroll stays inside the
 * table container. The lowest quoted total is not the lowest likely total.
 */
export function ComparisonTable({ comparison }: { comparison: QuoteComparison }) {
  const { quotes, rows, verdictNote } = comparison;
  return (
    <div>
      <div className="table-scroll">
        <table className="ledger-table" style={{ minWidth: 640 }}>
          <thead>
            <tr>
              <th scope="col" style={{ position: "sticky", left: 0, background: "var(--paper-2)" }}>
                Normalized item
              </th>
              {quotes.map((q) => (
                <th key={q.sourceLabel} scope="col" style={{ minWidth: 180 }}>
                  <span style={{ display: "block", color: "var(--ink)", fontWeight: 600, textTransform: "none", letterSpacing: 0 }}>
                    {q.sourceLabel}
                  </span>
                  <span className="num" style={{ display: "block", marginTop: "0.25rem", color: "var(--ink-soft)" }}>
                    {q.quotedTotalTHB === null ? "—" : thb(q.quotedTotalTHB)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.procedureKey}>
                <th scope="row" style={{ position: "sticky", left: 0, background: "var(--paper)", textTransform: "none", letterSpacing: 0, color: "var(--ink)", fontWeight: 500, whiteSpace: "normal" }}>
                  {row.displayName}
                </th>
                {row.perQuote.map((cell, i) => (
                  <td
                    key={i}
                    style={{
                      background: washFor(cell.status),
                      borderLeft: `2px solid ${markFor(cell.status)}`,
                    }}
                  >
                    <span
                      style={{
                        color: cell.status === "missing" ? "var(--flag)" : "var(--ink)",
                        fontWeight: cell.status === "missing" ? 600 : 400,
                      }}
                    >
                      {cell.detail}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        style={{
          marginTop: "1.4rem",
          display: "flex",
          gap: "1rem",
          alignItems: "flex-start",
          flexWrap: "wrap",
        }}
      >
        <TerracottaStamp label="FOR YOUR REVIEW" />
        <p className="t-body" style={{ maxWidth: "62ch", color: "var(--ink-soft)", margin: 0 }}>
          {verdictNote}
        </p>
      </div>
      <p className="disclosure" style={{ marginTop: "1rem" }}>
        Sample data. Fictional clinics for demonstration. Flagged for your review — not medical or financial advice.
      </p>
    </div>
  );
}
