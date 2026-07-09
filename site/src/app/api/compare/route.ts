import { NextResponse } from "next/server";
import { generateJSON, GEMINI_MODELS } from "@/lib/gemini";
import { comparisonSchema } from "@/lib/schemas";
import type { QuoteAnalysis, QuoteComparison, ComparisonRow } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Compact an analysis for the alignment prompt (drop verbose fields, keep the signal). */
function compact(a: QuoteAnalysis) {
  return {
    sourceLabel: a.sourceLabel,
    quotedTotalTHB: a.quotedTotalTHB,
    warrantyTerms: a.warrantyTerms,
    statedInclusions: a.statedInclusions,
    lineItems: a.lineItems.map((li) => ({
      category: li.category,
      description: li.description,
      brandOrMaterial: li.brandOrMaterial,
      quantity: li.quantity,
      totalTHB: li.totalTHB,
    })),
    checklist: a.checklist.map((c) => ({ item: c.item, status: c.status, severity: c.severity })),
  };
}

function comparePrompt(analyses: QuoteAnalysis[]): string {
  const compacted = analyses.map(compact);
  return [
    "You are Patientside aligning 2-3 dental quotes for a patient's review. Normalize the line",
    "items onto a SHARED procedure ontology so the same procedure lines up across quotes, even",
    "when the quotes use different wording or implant brands.",
    "",
    "Produce `rows`, each with a snake_case `procedureKey`, a human `displayName`, and `perQuote`:",
    "one cell PER INPUT QUOTE, in the SAME order as the analyses array below.",
    "For each cell: status = 'specified' (present with specifics), 'vague' (present but non-specific),",
    "or 'missing' (not in that quote). detail = a short human string, e.g. 'Straumann BLX x2 — ฿86,000'",
    "or 'not in quote'. totalTHB = the THB figure for that cell if known, else null.",
    "",
    "ROW ORDER: (1) procedures shared by two or more quotes first; (2) then procedures that appear",
    "in only one quote; (3) then ALWAYS these audit rows even if absent everywhere, keyed as shown:",
    "  warranty (procedureKey 'warranty'), medications ('medications'), follow_up_visits ('follow_up_visits'),",
    "  revision_policy ('revision_policy'). For audit rows, a quote that does not address the item is 'missing'.",
    "",
    "Never infer a value the quote does not state. 'not in quote' is the correct cell for an absent item.",
    "",
    "verdictNote: 2-3 neutral sentences framed 'for your review' — describe what differs and what a",
    "reader should confirm in writing. Do NOT declare a winner or disparage any clinic.",
    "",
    "ANALYSES (order is authoritative for perQuote cells):",
    JSON.stringify(compacted, null, 2),
  ].join("\n");
}

/** Align the quotes, retrying once on an upstream flake (mirrors the analyze route). */
async function runComparison(
  analyses: QuoteAnalysis[],
): Promise<{ rows: ComparisonRow[]; verdictNote: string }> {
  const opts = { model: GEMINI_MODELS.fast, temperature: 0.2 } as const;
  try {
    return await generateJSON<{ rows: ComparisonRow[]; verdictNote: string }>(
      comparePrompt(analyses),
      comparisonSchema,
      opts,
    );
  } catch {
    return await generateJSON<{ rows: ComparisonRow[]; verdictNote: string }>(
      comparePrompt(analyses),
      comparisonSchema,
      opts,
    );
  }
}

export async function POST(req: Request) {
  let analyses: QuoteAnalysis[];
  try {
    const body = (await req.json()) as { analyses?: QuoteAnalysis[] };
    analyses = body.analyses ?? [];
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!Array.isArray(analyses) || analyses.length < 2 || analyses.length > 3) {
    return NextResponse.json(
      { error: "Provide 2 or 3 prior analyses to compare." },
      { status: 400 },
    );
  }

  let result: { rows: ComparisonRow[]; verdictNote: string };
  try {
    result = await runComparison(analyses);
  } catch {
    return NextResponse.json(
      { error: "The comparison is temporarily unavailable. Please try again." },
      { status: 502 },
    );
  }

  const comparison: QuoteComparison = {
    quotes: analyses.map((a) => ({ sourceLabel: a.sourceLabel, quotedTotalTHB: a.quotedTotalTHB })),
    rows: result.rows,
    verdictNote: result.verdictNote,
  };

  return NextResponse.json(comparison);
}
