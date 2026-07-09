"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { QuoteLineItem } from "@/lib/types";
import { thb } from "@/lib/format";

// Categories where a named brand / material is expected — a null there is a flag.
const MATERIAL_BEARING = new Set<QuoteLineItem["category"]>([
  "implant",
  "crown",
  "bridge",
  "bone_graft",
  "veneer",
]);

const CATEGORY_LABEL: Partial<Record<QuoteLineItem["category"], string>> = {
  consult: "consultation",
  imaging: "imaging",
  medication: "medication",
  anesthesia: "anesthesia",
  lab_fee: "lab fee",
  follow_up: "follow-up",
  transfer: "transfer",
  hotel: "hotel",
  other: "line item",
};

/**
 * The extracted line items, populated row by row as the "extraction streams in".
 * Mono figures, right-aligned tabular prices, hairline rules — a typeset ledger.
 */
export function LineItemsLedger({
  items,
  revealRows,
}: {
  items: QuoteLineItem[];
  revealRows: number;
}) {
  const reduce = useReducedMotion();
  const shown = items.slice(0, Math.max(0, revealRows));

  return (
    <div className="table-scroll" role="region" aria-label="Extracted line items">
      <table className="ledger-table">
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col" className="num">Qty</th>
            <th scope="col" className="num">Total (THB)</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((item, i) => (
            <motion.tr
              key={`${item.category}-${i}`}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.24, ease: "easeOut" }}
            >
              <td>
                <span style={{ color: "var(--ink)" }}>{item.description}</span>
                {(() => {
                  const flagged = !item.brandOrMaterial && MATERIAL_BEARING.has(item.category);
                  const label = item.brandOrMaterial
                    ? item.brandOrMaterial
                    : flagged
                      ? "brand / material not stated"
                      : CATEGORY_LABEL[item.category] ?? null;
                  if (!label) return null;
                  return (
                    <span
                      style={{
                        display: "block",
                        color: flagged ? "var(--flag)" : "var(--ink-faint)",
                        fontSize: "0.6875rem",
                        marginTop: "0.2rem",
                      }}
                    >
                      {label}
                    </span>
                  );
                })()}
              </td>
              <td className="num" style={{ color: "var(--ink-soft)" }}>
                {item.quantity ?? "—"}
              </td>
              <td className="num" style={{ color: item.totalTHB === null ? "var(--flag)" : "var(--ink)", fontWeight: 500 }}>
                {item.totalTHB === null ? "n/p" : thb(item.totalTHB)}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
