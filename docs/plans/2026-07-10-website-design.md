# Patientside — website requirements & functional design

*Binding spec for the build agents. Stack and plumbing already exist (see docs/infra-notes.md).
Brand rules live in 2026-07-10-brand-visual-direction.md. Both are mandatory reading.*

## Scope

One immersive landing page (`/`) implementing sections A–K below, backed by **genuinely
functional** Gemini features — real API calls, real document intelligence, no faked outputs.
Two auxiliary routes: `GET /api/health` (exists) and the feature APIs below. No auth, no
database — this is a concept-proof running locally with `npm run dev` (and `npm run build`
must pass).

## Tech constraints

- Next.js 16 App Router in `site/` (exists), TypeScript strict, Tailwind v4.
- Gemini via `site/src/lib/gemini.ts` (exists): default `gemini-flash-latest` for extraction
  and structured output; `gemini-pro-latest` for the consultation brief and GP letter.
  Auth pattern per infra-notes (SDK takes the key; NEVER `Authorization: Bearer`).
- All Gemini structured output must use `responseSchema` (typed JSON), temperature ≤ 0.3.
- Fonts self-hosted via `next/font`. No external requests at runtime except Gemini.
- All sample documents and benchmark data ship in the repo (`site/src/data/`, `site/public/samples/`).

## Shared type contract — `site/src/lib/types.ts`

Backend agent OWNS this file; frontend agent IMPORTS from it. Create it verbatim first:

```ts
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
```

## Feature APIs (all in `site/src/app/api/`)

### 1. `POST /api/analyze` — the hero (True-Cost Quote Analyzer)
- Body: multipart with `file` (pdf/png/jpg/webp, ≤ 10MB) **or** JSON `{ sampleId: 's1'|'s2'|'s3' }`.
- Samples load from `site/public/samples/quote-s{n}.pdf`.
- Pipeline: file → Gemini multimodal (`gemini-flash-latest`, responseSchema derived from
  `QuoteAnalysis` minus `trueCost`/`isSample`) with the **exclusion-audit checklist** injected
  into the prompt from `site/src/data/checklist.ts` (curated, per-procedure-category items —
  implant brand named; crown material named; bone graft priced if implants present; meds
  included; imaging included; follow-up visit count stated; revision/complication policy;
  warranty in writing; ICU/overage terms for surgical; what happens if a crown fails at
  month 4). Prompt MUST instruct: "If the document does not state it, return null / 'missing'
  — never infer. 'Not found in document' is a correct answer."
- Server then computes `trueCost`: sum missing high-severity items priced from
  `site/src/data/benchmarks.ts` bands; attach matching benchmark band. This arithmetic is
  code, not Gemini.
- Response: `QuoteAnalysis`. Errors: 415 unreadable file, 422 "doesn't look like a medical/
  dental quote" (Gemini classifier field), 502 upstream with retry-once.

### 2. `POST /api/compare`
- Body: `{ analyses: QuoteAnalysis[] }` (2–3, from prior analyze calls — client holds state).
- Gemini (`gemini-flash-latest`) aligns line items onto a shared procedure ontology →
  `QuoteComparison` via responseSchema. Rows ordered: shared procedures first, then
  per-quote-only items, then always the audit rows (warranty, meds, follow-ups, revision
  policy). Client renders red/amber/jade cells from `status`.

### 3. `POST /api/copilot`
- Body: `{ analysis: QuoteAnalysis }` → `ConsultationBrief` (`gemini-pro-latest`,
  responseSchema). 6–10 questions, each tied to a specific gap found in THIS quote
  (reference the line item), plus plain-English explainers for every procedure present.

### 4. `POST /api/records`
- Body: `{ sampleId: 'thai-discharge-1' }` or multipart file. Source:
  `site/public/samples/thai-discharge-1.pdf` (synthetic Thai-language discharge summary).
- Streams (SSE or chunked text) a GP-ready English letter: procedure performed,
  materials/lot where stated, medications with dosages, follow-up protocol, red-flag symptoms
  "per the treating provider's instructions". Header block: "Prepared by Patientside Records
  Bridge — for clinical review by your practitioner."
- UI shows the Thai document and the English letter side by side, letter typing in as it streams.

### 5. Savings estimator — client-side + `GET /api/benchmarks`
- Deterministic: procedure picker + home country (US/UK/AU) → all-in range from
  `benchmarks.ts` (procedure band + flights band + hotel band + "the visits nobody mentions"
  line). Static FX table with a dated note. No Gemini needed; NO fake precision — ranges only.

## Sample data to fabricate (backend agent)

All fictional, all labeled. Fictional clinic names (verify no real Bangkok clinic shares
them): **"Siam Smile Institute"**, **"Sukhumvit 33 Dental Studio"**, **"Chao Phraya
International Dental"**.

1. Three quote PDFs (`site/public/samples/quote-s{1,2,3}.pdf`) — generated from HTML via
   Playwright print-to-PDF (or equivalent), each visually distinct (different letterheads,
   layouts, fonts — they must look like three unrelated real-world documents, one can be a
   photographed-paper look). Same underlying case: patient needs 2 implants + crowns, upper
   molars. Deliberate differences:
   - s1: Straumann BLX named, bone graft included, meds included, 5-yr written warranty,
     ฿ higher total. (The honest expensive one.)
   - s2: implant brand NOT stated, bone graft absent, meds absent, "warranty: yes" vague,
     ฿ attractive total. (The one that looks cheapest and isn't.)
   - s3: Osstem TS named, bone graft "if required, TBD", meds included, 3-yr warranty,
     follow-up visits unstated, hotel transfer included. (The middle case.)
   Realistic THB pricing from the benchmark bands. Footer on each: "Sample document —
   fictional clinic, created for demonstration."
2. One synthetic Thai discharge summary PDF (real Thai text, medically plausible for
   implant surgery + amoxicillin course; include one lot number and one follow-up protocol).
3. `site/src/data/benchmarks.ts` — Bangkok price bands (THB) with `verifiedLabel: "sample
   benchmark — demo data, June 2026"`: single implant+crown 45k–85k; bone graft 8k–25k;
   sinus lift 25k–45k; zirconia crown 12k–18k; root canal 8k–15k; full-arch 350k–650k;
   panoramic X-ray 800–1500; CT 3k–5k; typical meds course 500–1500; per-visit follow-up
   500–1000; plus US/UK/AU comparison bands and flight/hotel bands.
4. `site/src/data/dossiers.ts` — 3 sample clinic dossiers (the fictional clinics):
   verification evidence arrays ("Dental council registration sighted 2026-06", "Implant
   stock invoices reviewed: Straumann, Osstem", "Warranty terms in writing: 5 years",
   "Sterilization audit report dated 2026-05"), materials lists, freshness badges, and an
   honest `notVerified` list too (dossiers admit what they haven't checked — that's the brand).

## Frontend sections (frontend agent)

IA and art direction per the brand doc's per-section table (A–K). Additional behavior spec:

- **A Hero/analyzer**: drop-zone accepts drag/drop + click-to-browse + the 3 sample chips.
  On analyze: ledger builds progressively (stream or staged reveal of the returned analysis
  — staging in the client is fine: rows in first, then checklist marks, then delta count-up;
  total sequence 3–6s, skippable). After one analysis, offer "Add a second quote to compare"
  → after 2–3, "Compare all" renders the comparison table inline. Free-tier gating is
  *simulated honestly*: single analysis fully free; the compare CTA carries the "$99 —
  included in demo" paper tag (no fake checkout — a small "demo mode" note).
- **B Scroll story**: integrate `PhaseScrubStory` (components come from the scroll-story
  skill assets — integration agent handles; frontend agent leaves a clearly-marked mount
  point `<ConflictStory />` with a stacked-poster fallback so the page works before assets land).
- **C–K** per brand doc. Copilot (from feature 3) surfaces inside D as "Prepare for the
  consultation" after an analysis exists; Records Bridge demo lives in G (Aftercare).
- **Header**: wordmark "PATIENTSIDE" (Plex Mono, tracked) + "Paid by you. Never by clinics."
  + theme toggle + one CTA ("Analyze a quote") that scrolls to hero. Sticky, paper with
  hairline on scroll.
- SEO: full metadata, OG image (`site/public/og.png` — generate a typographic one in code or
  from the brand tokens), semantic HTML throughout.

## Acceptance criteria (integration gate)

1. `npm run build` green; `npm run dev` serves `/` with zero console errors.
2. Each sample chip → real Gemini call → correct ledger with s2 showing ≥ 3 red flags
   (missing brand, missing bone graft, missing meds) and a true-cost delta > ฿20,000.
3. Upload path works with an arbitrary phone-photo of a printed quote (test with a rendered
   screenshot of one of the sample PDFs).
4. Compare renders 3 quotes with aligned rows and red cells where items are absent.
5. Copilot brief references at least 2 specific gaps from the analyzed quote by name.
6. Records Bridge streams a plausible English GP letter from the Thai sample.
7. Reduced-motion, keyboard-only, and 360px-width passes on all sections.
8. No API key ever reaches the client bundle (`grep` the build output for the key prefix).
9. Every fictional clinic/sample surface carries its sample-data disclosure.
10. Lighthouse (or equivalent): no layout shift on hero after fonts load (use
    `font-display: swap` + size-adjust fallbacks).

## Build split (for the orchestrator)

- **Agent B1 (backend/data)**: types.ts, checklist.ts, benchmarks.ts, dossiers.ts, sample
  PDFs, all 4 API routes + savings endpoint, plus a `site/scripts/smoke-api.mjs` that calls
  each API with sample inputs and asserts shape + key findings (run it: it must pass live).
- **Agent B2 (frontend)**: layout, theme system, all sections A–K (B as mount point), all
  ledger/marginalia components, responsive + a11y. Works against B1's types; may stub API
  responses with one recorded fixture per endpoint until integration (fixtures generated
  by B1's smoke script into `site/src/data/fixtures/`).
- **Agent B3 (integration)**: wire real APIs into the UI, scroll-story assets, end-to-end
  verification against the acceptance criteria, fix what fails.
