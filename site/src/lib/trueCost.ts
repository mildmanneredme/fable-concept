/**
 * True-cost arithmetic — CODE, not Gemini.
 *
 * The model extracts line items and flags which checklist items are not properly
 * specified. This module prices the money those gaps represent: for every
 * HIGH-severity checklist item that is 'missing' or 'vague' AND carries a
 * benchmark cost model, we add the benchmark band (scaled to the case) to the
 * estimated true cost. "Vague" counts because an item you cannot rely on in
 * writing (e.g. "bone graft: if required, TBD") is money you may still owe.
 *
 * Everything is banded and every assumption is recorded — this is a "for your
 * review" estimate, never a precise figure.
 */

import type { ChecklistFinding, QuoteAnalysis, QuoteLineItem } from "@/lib/types";
import { CHECKLIST_BY_ID } from "@/data/checklist";
import { PROCEDURE_BENCHMARKS } from "@/data/benchmarks";

function formatTHB(n: number): string {
  return "฿" + n.toLocaleString("en-US");
}

/** Count implants in the quote (default to 1 per implant line when quantity is null). */
export function countImplants(lineItems: QuoteLineItem[]): number {
  const implantLines = lineItems.filter((li) => li.category === "implant");
  if (implantLines.length === 0) return 0;
  const summed = implantLines.reduce((acc, li) => acc + (li.quantity ?? 1), 0);
  return Math.max(summed, implantLines.length, 1);
}

function sumQuotedTHB(lineItems: QuoteLineItem[], quotedTotalTHB: number | null): number {
  if (typeof quotedTotalTHB === "number") return quotedTotalTHB;
  return lineItems.reduce((acc, li) => acc + (li.totalTHB ?? 0), 0);
}

export function computeTrueCost(params: {
  lineItems: QuoteLineItem[];
  checklist: ChecklistFinding[];
  quotedTotalTHB: number | null;
}): QuoteAnalysis["trueCost"] {
  const { lineItems, checklist, quotedTotalTHB } = params;
  const implantCount = countImplants(lineItems);
  const quotedTHB = sumQuotedTHB(lineItems, quotedTotalTHB);

  let low = 0;
  let high = 0;
  const assumptions: string[] = [];

  // Index findings by the checklist item label so we can look up cost models.
  for (const item of Object.values(CHECKLIST_BY_ID)) {
    if (!item.costModel || item.severity !== "high") continue;
    const finding = checklist.find((f) => f.item === item.item);
    if (!finding) continue;
    if (finding.status === "specified") continue; // properly covered — no hidden cost

    const bench = PROCEDURE_BENCHMARKS[item.costModel.benchmarkKey];
    if (!bench) continue;

    let qty = 1;
    let qtyLabel = "";
    if (item.costModel.per === "implant") {
      qty = Math.max(implantCount, 1);
      qtyLabel = `${qty} implant site${qty === 1 ? "" : "s"}`;
    } else if (item.costModel.per === "case" && "assumedVisits" in item.costModel) {
      qty = item.costModel.assumedVisits;
      qtyLabel = `${qty} visits (assumed)`;
    }

    const addLow = bench.bandTHB.lowTHB * qty;
    const addHigh = bench.bandTHB.highTHB * qty;
    low += addLow;
    high += addHigh;

    const statusWord = finding.status === "missing" ? "not in quote" : "not firm (vague)";
    const scaleNote = qtyLabel ? ` × ${qtyLabel}` : "";
    assumptions.push(
      `${bench.displayName} ${statusWord}: ${formatTHB(bench.bandTHB.lowTHB)}–${formatTHB(bench.bandTHB.highTHB)} ${bench.unit}${scaleNote} = ${formatTHB(addLow)}–${formatTHB(addHigh)}.`,
    );
  }

  // Attach the matching benchmark band for the case's primary procedure.
  let benchmarkBandTHB: QuoteAnalysis["trueCost"]["benchmarkBandTHB"] = null;
  if (implantCount > 0) {
    const b = PROCEDURE_BENCHMARKS.implant_crown.bandTHB;
    benchmarkBandTHB = {
      lowTHB: b.lowTHB * implantCount,
      highTHB: b.highTHB * implantCount,
      procedureKey: "implant_crown",
    };
  }

  if (assumptions.length === 0) {
    assumptions.push("No high-severity exclusions priced — the quote specifies the surgical essentials.");
  }

  return {
    quotedTHB,
    estimatedMissingTHB: { lowTHB: low, highTHB: high, assumptions },
    benchmarkBandTHB,
  };
}
