import { NextResponse } from "next/server";
import { generateJSON, GEMINI_MODELS } from "@/lib/gemini";
import { consultationBriefSchema } from "@/lib/schemas";
import type { ConsultationBrief, QuoteAnalysis } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function copilotPrompt(a: QuoteAnalysis): string {
  const gaps = a.checklist.filter((c) => c.status !== "specified");
  const procedures = [...new Set(a.lineItems.map((li) => li.category))];
  const view = {
    sourceLabel: a.sourceLabel,
    quotedTotalTHB: a.quotedTotalTHB,
    warrantyTerms: a.warrantyTerms,
    lineItems: a.lineItems.map((li) => ({
      category: li.category,
      description: li.description,
      brandOrMaterial: li.brandOrMaterial,
      totalTHB: li.totalTHB,
    })),
    gaps: gaps.map((g) => ({ item: g.item, status: g.status, severity: g.severity, note: g.note })),
    proceduresPresent: procedures,
  };

  return [
    "You are Patientside preparing a patient to walk into (or video-call) a dental clinic and get",
    "the gaps in THIS specific quote closed. Produce a consultation brief.",
    "",
    "questions: 6 to 10 questions. EACH question must tie to a specific gap or line item in THIS",
    "quote — name the item (e.g. the missing implant brand, the absent bone graft, the vague",
    "'warranty: yes'). `why` explains, in one or two sentences, what the gap could cost or risk.",
    "`demandInWriting` = true when the answer should be pinned down in the written quote/contract.",
    "Prioritise the high-severity gaps. Do not invent gaps that are not in the data below.",
    "",
    "explainers: a plain-English one-liner for EVERY procedure category present in the quote",
    "(and any key term a patient wouldn't know, e.g. 'osseointegration', 'bone graft', 'zirconia').",
    "",
    "Tone: calm, precise, evidence-first. No alarmism, no medical advice — this is preparation to",
    "ask better questions. Frame as 'for your review'.",
    "",
    "QUOTE ANALYSIS:",
    JSON.stringify(view, null, 2),
  ].join("\n");
}

export async function POST(req: Request) {
  let analysis: QuoteAnalysis;
  try {
    const body = (await req.json()) as { analysis?: QuoteAnalysis };
    if (!body.analysis || !Array.isArray(body.analysis.checklist)) {
      return NextResponse.json({ error: "Provide a prior analysis." }, { status: 400 });
    }
    analysis = body.analysis;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  let brief: ConsultationBrief;
  try {
    brief = await generateJSON<ConsultationBrief>(copilotPrompt(analysis), consultationBriefSchema, {
      model: GEMINI_MODELS.reasoning,
      temperature: 0.3,
    });
  } catch {
    return NextResponse.json(
      { error: "The consultation brief is temporarily unavailable. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json(brief);
}
