/**
 * Gemini responseSchema definitions (OpenAPI-subset objects the @google/genai SDK
 * accepts as `responseSchema`). Kept in one place so the API routes stay readable.
 *
 * Type strings use the SDK's Type enum values ("OBJECT" | "ARRAY" | "STRING" |
 * "NUMBER" | "INTEGER" | "BOOLEAN"). Nullable + required together let the model
 * return an explicit null for "not found in document" while still emitting the key.
 */

import type { ItemStatus } from "@/lib/types";

const STATUS_VALUES: ItemStatus[] = ["specified", "vague", "missing"];

const LINE_ITEM_CATEGORIES = [
  "implant", "crown", "bridge", "bone_graft", "sinus_lift", "extraction",
  "veneer", "whitening", "root_canal", "consult", "imaging", "medication",
  "anesthesia", "lab_fee", "follow_up", "hotel", "transfer", "other",
];

const nullableNumber = { type: "NUMBER", nullable: true } as const;
const nullableString = { type: "STRING", nullable: true } as const;

const lineItemSchema = {
  type: "OBJECT",
  properties: {
    category: { type: "STRING", enum: LINE_ITEM_CATEGORIES },
    description: { type: "STRING" },
    brandOrMaterial: nullableString,
    quantity: nullableNumber,
    unitPriceTHB: nullableNumber,
    totalTHB: nullableNumber,
    visitsIncluded: nullableNumber,
  },
  required: [
    "category", "description", "brandOrMaterial", "quantity",
    "unitPriceTHB", "totalTHB", "visitsIncluded",
  ],
  propertyOrdering: [
    "category", "description", "brandOrMaterial", "quantity",
    "unitPriceTHB", "totalTHB", "visitsIncluded",
  ],
};

const checklistFindingSchema = {
  type: "OBJECT",
  properties: {
    id: { type: "STRING", description: "The checklist item id you were given." },
    status: { type: "STRING", enum: STATUS_VALUES },
    note: { type: "STRING", description: "Auditor's marginal note, <= 90 characters." },
  },
  required: ["id", "status", "note"],
  propertyOrdering: ["id", "status", "note"],
};

/**
 * What /api/analyze asks Gemini for: extraction + checklist statuses + a document
 * classifier. trueCost, isSample and finding severities are added by the server.
 */
export const quoteExtractionSchema = {
  type: "OBJECT",
  properties: {
    documentLooksLikeDentalQuote: {
      type: "BOOLEAN",
      description: "True only if this reads as a medical/dental price quote or treatment estimate.",
    },
    classifierReason: { type: "STRING", description: "One short sentence explaining the classification." },
    sourceLabel: { type: "STRING", description: "Clinic name as printed, or 'Uploaded quote'." },
    lineItems: { type: "ARRAY", items: lineItemSchema },
    quotedTotalTHB: nullableNumber,
    warrantyTerms: nullableString,
    statedInclusions: { type: "ARRAY", items: { type: "STRING" } },
    checklist: { type: "ARRAY", items: checklistFindingSchema },
    confidenceNote: { type: "STRING", description: "Honest caveat about extraction confidence." },
  },
  required: [
    "documentLooksLikeDentalQuote", "classifierReason", "sourceLabel", "lineItems",
    "quotedTotalTHB", "warrantyTerms", "statedInclusions", "checklist", "confidenceNote",
  ],
  propertyOrdering: [
    "documentLooksLikeDentalQuote", "classifierReason", "sourceLabel", "lineItems",
    "quotedTotalTHB", "warrantyTerms", "statedInclusions", "checklist", "confidenceNote",
  ],
};

const comparisonRowSchema = {
  type: "OBJECT",
  properties: {
    procedureKey: { type: "STRING", description: "Normalized ontology key, snake_case." },
    displayName: { type: "STRING" },
    perQuote: {
      type: "ARRAY",
      description: "One cell per input quote, in the SAME order as the input analyses.",
      items: {
        type: "OBJECT",
        properties: {
          status: { type: "STRING", enum: STATUS_VALUES },
          detail: { type: "STRING", description: "e.g. 'Straumann BLX x2 — ฿86,000' or 'not in quote'." },
          totalTHB: nullableNumber,
        },
        required: ["status", "detail", "totalTHB"],
        propertyOrdering: ["status", "detail", "totalTHB"],
      },
    },
  },
  required: ["procedureKey", "displayName", "perQuote"],
  propertyOrdering: ["procedureKey", "displayName", "perQuote"],
};

/** /api/compare — rows + verdict; the `quotes` header is filled server-side. */
export const comparisonSchema = {
  type: "OBJECT",
  properties: {
    rows: { type: "ARRAY", items: comparisonRowSchema },
    verdictNote: { type: "STRING", description: "2-3 neutral sentences, 'for your review' framing." },
  },
  required: ["rows", "verdictNote"],
  propertyOrdering: ["rows", "verdictNote"],
};

/** /api/copilot — the consultation brief. */
export const consultationBriefSchema = {
  type: "OBJECT",
  properties: {
    questions: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          question: { type: "STRING" },
          why: { type: "STRING", description: "Tie to a specific gap or line item in THIS quote." },
          demandInWriting: { type: "BOOLEAN" },
        },
        required: ["question", "why", "demandInWriting"],
        propertyOrdering: ["question", "why", "demandInWriting"],
      },
    },
    explainers: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          term: { type: "STRING" },
          plainEnglish: { type: "STRING" },
        },
        required: ["term", "plainEnglish"],
        propertyOrdering: ["term", "plainEnglish"],
      },
    },
  },
  required: ["questions", "explainers"],
  propertyOrdering: ["questions", "explainers"],
};
