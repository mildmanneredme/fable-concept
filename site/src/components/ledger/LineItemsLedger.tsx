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
 * The extracted line items as a borderless table in a card: gray column
 * headers, hairline row dividers, tabular numerals. Rows stream in as the
 * extraction reveals.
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
    <div className="table-wrap" role="region" aria-label="Extracted line items">
      <table className="a-table">
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col" className="num">Qty</th>
            <th scope="col" className="num">Total (THB)</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((item, i) => {
            const flagged = !item.brandOrMaterial && MATERIAL_BEARING.has(item.category);
            const label = item.brandOrMaterial
              ? item.brandOrMaterial
              : flagged
                ? "brand / material not stated"
                : CATEGORY_LABEL[item.category] ?? null;
            return (
              <motion.tr
                key={`${item.category}-${i}`}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
              >
                <td>
                  <span style={{ color: "var(--ink)", fontWeight: 500 }}>{item.description}</span>
                  {label && (
                    <span
                      style={{
                        display: "block",
                        color: flagged ? "var(--bad)" : "var(--ink-tertiary)",
                        fontSize: "0.75rem",
                        marginTop: "0.2rem",
                        fontWeight: flagged ? 500 : 400,
                      }}
                    >
                      {label}
                    </span>
                  )}
                </td>
                <td className="num" style={{ color: "var(--ink-secondary)" }}>
                  {item.quantity ?? "—"}
                </td>
                <td className="num" style={{ color: item.totalTHB === null ? "var(--bad)" : "var(--ink)", fontWeight: 600 }}>
                  {item.totalTHB === null ? "n/p" : thb(item.totalTHB)}
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
