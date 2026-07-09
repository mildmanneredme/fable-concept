export type ItemStatus = 'specified' | 'vague' | 'missing';
export type Severity = 'low' | 'medium' | 'high';

export interface QuoteLineItem {
  category:
    | 'implant' | 'crown' | 'bridge' | 'bone_graft' | 'sinus_lift' | 'extraction'
    | 'veneer' | 'whitening' | 'root_canal' | 'consult' | 'imaging' | 'medication'
    | 'anesthesia' | 'lab_fee' | 'follow_up' | 'hotel' | 'transfer' | 'other';
  description: string;              // as written in the document
  brandOrMaterial: string | null;   // null = not stated in document
  quantity: number | null;
  unitPriceTHB: number | null;
  totalTHB: number | null;
  visitsIncluded: number | null;
}

export interface ChecklistFinding {
  item: string;                     // e.g. "Implant system named in writing"
  status: ItemStatus;
  note: string;                     // auditor's marginalia, ≤ 90 chars
  severity: Severity;
}

export interface QuoteAnalysis {
  sourceLabel: string;              // clinic name as printed, or "Uploaded quote"
  isSample: boolean;
  currency: 'THB';
  lineItems: QuoteLineItem[];
  quotedTotalTHB: number | null;
  warrantyTerms: string | null;     // null = not found in document
  statedInclusions: string[];
  checklist: ChecklistFinding[];    // one entry per checklist item, ALWAYS complete
  trueCost: {
    quotedTHB: number;
    estimatedMissingTHB: { lowTHB: number; highTHB: number; assumptions: string[] };
    benchmarkBandTHB: { lowTHB: number; highTHB: number; procedureKey: string } | null;
  };
  confidenceNote: string;           // honest caveat about extraction confidence
}

export interface ComparisonRow {
  procedureKey: string;             // normalized ontology key
  displayName: string;
  perQuote: Array<{
    status: ItemStatus;
    detail: string;                 // "Straumann BLX ×2 — ฿86,000" or "not in quote"
    totalTHB: number | null;
  }>;
}

export interface QuoteComparison {
  quotes: Array<{ sourceLabel: string; quotedTotalTHB: number | null }>;
  rows: ComparisonRow[];
  verdictNote: string;              // 2-3 sentences, neutral, "for your review" framing
}

export interface ConsultationBrief {
  questions: Array<{ question: string; why: string; demandInWriting: boolean }>;
  explainers: Array<{ term: string; plainEnglish: string }>;
}
