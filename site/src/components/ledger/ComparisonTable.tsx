"use client";

import type { QuoteComparison, ItemStatus } from "@/lib/types";
import { thb } from "@/lib/format";

const detailColor = (s: ItemStatus) =>
  s === "missing" ? "var(--bad)" : s === "vague" ? "var(--warn)" : "var(--ink)";

/**
 * The multi-quote comparison as a borderless table in a card: normalized
 * procedure rows, one column per quote, red-tinted missing cells. Horizontal
 * scroll stays inside the table container. The lowest quoted total is not the
 * lowest likely total — the verdict says so in plain helper text.
 */
export function ComparisonTable({ comparison }: { comparison: QuoteComparison }) {
  const { quotes, rows, verdictNote } = comparison;
  return (
    <div>
      <div className="table-wrap">
        <table className="a-table" style={{ minWidth: 640 }}>
          <thead>
            <tr>
              <th scope="col" style={{ position: "sticky", left: 0, background: "var(--bg)", zIndex: 1 }}>
                Normalized item
              </th>
              {quotes.map((q) => (
                <th key={q.sourceLabel} scope="col" style={{ minWidth: 180 }}>
                  <span style={{ display: "block", color: "var(--ink)", fontWeight: 600 }}>
                    {q.sourceLabel}
                  </span>
                  <span className="num tnum" style={{ display: "block", marginTop: "0.25rem", color: "var(--ink-secondary)", fontWeight: 500 }}>
                    {q.quotedTotalTHB === null ? "—" : thb(q.quotedTotalTHB)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.procedureKey}>
                <th
                  scope="row"
                  style={{
                    position: "sticky",
                    left: 0,
                    background: "var(--bg)",
                    color: "var(--ink)",
                    fontWeight: 500,
                    whiteSpace: "normal",
                    zIndex: 1,
                  }}
                >
                  {row.displayName}
                </th>
                {row.perQuote.map((cell, i) => (
                  <td key={i} className={cell.status === "missing" ? "cell-bad" : undefined}>
                    <span
                      className="cell-detail"
                      style={{
                        color: detailColor(cell.status),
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
          marginTop: "1.2rem",
          display: "flex",
          gap: "0.8rem",
          alignItems: "flex-start",
          flexWrap: "wrap",
        }}
      >
        <span className="pill pill-neutral" style={{ marginTop: "0.15rem" }}>For your review</span>
        <p className="t-body" style={{ maxWidth: "62ch", margin: 0 }}>
          {verdictNote}
        </p>
      </div>
      <p className="disclosure" style={{ marginTop: "0.9rem" }}>
        Sample data. Fictional clinics for demonstration. Flagged for your review — not medical or financial advice.
      </p>
    </div>
  );
}
