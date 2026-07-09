import { NextResponse } from "next/server";
import { generateJSON, filePart, GEMINI_MODELS, type Part } from "@/lib/gemini";
import { quoteExtractionSchema } from "@/lib/schemas";
import { EXCLUSION_CHECKLIST, checklistForPrompt } from "@/data/checklist";
import { computeTrueCost } from "@/lib/trueCost";
import {
  readBody,
  loadSampleFile,
  ACCEPTED_MIME,
  MAX_UPLOAD_BYTES,
  type UploadedFile,
} from "@/lib/request";
import type {
  ChecklistFinding,
  ItemStatus,
  QuoteAnalysis,
  QuoteLineItem,
} from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const SAMPLE_FILES: Record<string, string> = {
  s1: "quote-s1.pdf",
  s2: "quote-s2.pdf",
  s3: "quote-s3.pdf",
};

interface QuoteExtraction {
  documentLooksLikeDentalQuote: boolean;
  classifierReason: string;
  sourceLabel: string;
  lineItems: QuoteLineItem[];
  quotedTotalTHB: number | null;
  warrantyTerms: string | null;
  statedInclusions: string[];
  checklist: Array<{ id: string; status: ItemStatus; note: string }>;
  confidenceNote: string;
}

const VALID_STATUS: ItemStatus[] = ["specified", "vague", "missing"];

function analyzePrompt(): string {
  return [
    "You are Patientside's document-intelligence auditor. Patientside is a patient-side",
    "(never clinic-paid) navigator for Thai dental travel. You are reading ONE dental price",
    "quote / treatment estimate provided as an attached PDF or photo.",
    "",
    "SACRED RULE — the anti-hallucination guarantee of this product:",
    "If the document does not state something, return null (for values) or 'missing' (for",
    "checklist status). NEVER infer, assume, or fill in a plausible value. 'Not found in the",
    "document' is a correct and expected answer. Do not convert currencies. Prices are Thai Baht.",
    "",
    "EXTRACTION:",
    "- lineItems: one entry per priced line or listed procedure. `description` verbatim as written.",
    "  `brandOrMaterial` ONLY if a brand or material is actually named (e.g. 'Straumann BLX',",
    "  'zirconia'); otherwise null. Generic words like 'titanium implant' or 'porcelain crown'",
    "  are NOT a brand/material — use null. Numbers (`quantity`, `unitPriceTHB`, `totalTHB`,",
    "  `visitsIncluded`) only when clearly printed; otherwise null.",
    "- sourceLabel: the clinic name as printed. If none, 'Uploaded quote'.",
    "- quotedTotalTHB: the printed grand total in THB, else null.",
    "- warrantyTerms: the warranty text verbatim if present, else null.",
    "- statedInclusions: short phrases the document explicitly says are included.",
    "- documentLooksLikeDentalQuote: true only if this reads as a medical/dental quote or",
    "  treatment estimate. If it is clearly something else, set false and explain in classifierReason.",
    "",
    "EXCLUSION-AUDIT CHECKLIST — return EXACTLY ONE finding per item id below, using the id verbatim.",
    "status = 'specified' (clearly and specifically stated), 'vague' (mentioned but without the",
    "required specifics), or 'missing' (not addressed at all). note = a short auditor's remark, <=90 chars.",
    "Do NOT assign severity — that is added later. Judge ONLY what the document says.",
    "",
    checklistForPrompt(),
    "",
    "confidenceNote: one honest sentence about how confident the extraction is (legibility, layout).",
  ].join("\n");
}

function assembleChecklist(extracted: QuoteExtraction["checklist"]): ChecklistFinding[] {
  return EXCLUSION_CHECKLIST.map((item) => {
    const found = extracted.find((c) => c.id === item.id);
    const status: ItemStatus =
      found && VALID_STATUS.includes(found.status) ? found.status : "missing";
    const note = (found?.note ?? "Not addressed in the document.").slice(0, 90);
    return { item: item.item, status, note, severity: item.severity };
  });
}

async function runExtraction(file: UploadedFile): Promise<QuoteExtraction> {
  const parts: Part[] = [filePart(file.bytes, file.mimeType), { text: analyzePrompt() }];
  // Retry once on upstream failure, then surface as 502.
  try {
    return await generateJSON<QuoteExtraction>(parts, quoteExtractionSchema, {
      model: GEMINI_MODELS.fast,
      temperature: 0.2,
    });
  } catch {
    return await generateJSON<QuoteExtraction>(parts, quoteExtractionSchema, {
      model: GEMINI_MODELS.fast,
      temperature: 0.2,
    });
  }
}

export async function POST(req: Request) {
  let file: UploadedFile;
  let isSample = false;

  try {
    const body = await readBody(req);
    if (body.file) {
      file = body.file;
      if (!ACCEPTED_MIME.includes(file.mimeType)) {
        return NextResponse.json(
          { error: "This file isn't readable as a quote. Try a PDF or a photo of the printed page." },
          { status: 415 },
        );
      }
      if (file.bytes.byteLength === 0) {
        return NextResponse.json({ error: "The uploaded file is empty." }, { status: 415 });
      }
      if (file.bytes.byteLength > MAX_UPLOAD_BYTES) {
        return NextResponse.json({ error: "File too large (max 10MB)." }, { status: 413 });
      }
    } else {
      const sampleId = String(body.json.sampleId ?? "");
      const fileName = SAMPLE_FILES[sampleId];
      if (!fileName) {
        return NextResponse.json(
          { error: "Provide a file upload or a valid sampleId (s1, s2, s3)." },
          { status: 400 },
        );
      }
      file = await loadSampleFile(fileName);
      isSample = true;
    }
  } catch {
    return NextResponse.json({ error: "Could not read the request." }, { status: 400 });
  }

  let extracted: QuoteExtraction;
  try {
    extracted = await runExtraction(file);
  } catch {
    return NextResponse.json(
      { error: "The analyzer is temporarily unavailable. Please try again." },
      { status: 502 },
    );
  }

  if (!extracted.documentLooksLikeDentalQuote) {
    return NextResponse.json(
      {
        error: "This doesn't look like a medical or dental quote.",
        reason: extracted.classifierReason,
      },
      { status: 422 },
    );
  }

  const checklist = assembleChecklist(extracted.checklist);
  const trueCost = computeTrueCost({
    lineItems: extracted.lineItems,
    checklist,
    quotedTotalTHB: extracted.quotedTotalTHB,
  });

  const analysis: QuoteAnalysis = {
    sourceLabel: extracted.sourceLabel || (isSample ? "Sample quote" : "Uploaded quote"),
    isSample,
    currency: "THB",
    lineItems: extracted.lineItems,
    quotedTotalTHB: extracted.quotedTotalTHB,
    warrantyTerms: extracted.warrantyTerms,
    statedInclusions: extracted.statedInclusions,
    checklist,
    trueCost,
    confidenceNote: extracted.confidenceNote,
  };

  return NextResponse.json(analysis);
}
