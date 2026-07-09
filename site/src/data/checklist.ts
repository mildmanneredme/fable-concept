import type { Severity } from "@/lib/types";

/**
 * The exclusion-audit checklist — the curated set of per-quote hygiene items an
 * honest dental-travel navigator would check every quote against. It is injected
 * verbatim into the /api/analyze prompt so Gemini returns exactly one finding per
 * item, and it drives the code-side true-cost arithmetic (see lib/trueCost.ts).
 *
 * Severity is authoritative HERE, not from the model: /api/analyze assigns each
 * finding the severity defined below and only asks Gemini for the status + note.
 * This keeps the true-cost computation deterministic and the anti-hallucination
 * guarantee intact.
 *
 * `costModel` links an item to a benchmark price band. When a high-severity item
 * is not properly specified (status 'missing' or 'vague'), the server prices it
 * from that band and adds it to the true-cost delta — the money the cheap-looking
 * quote quietly leaves for the patient to pay later.
 */

export type ChecklistCostModel =
  | { benchmarkKey: "bone_graft"; per: "implant" } // priced per implant site
  | { benchmarkKey: "cbct"; per: "case" }
  | { benchmarkKey: "meds_course"; per: "case" }
  | { benchmarkKey: "follow_up_visit"; per: "case"; assumedVisits: number };

export interface ChecklistItem {
  /** Stable id — the model echoes this back so we can re-key findings. */
  id: string;
  /** The finding label surfaced in the ledger (becomes ChecklistFinding.item). */
  item: string;
  /** Authoritative severity — assigned in code, never inferred by the model. */
  severity: Severity;
  /** Plain-language description of what "specified" looks like, for the prompt. */
  guidance: string;
  /** When this item is relevant (informational for the model + notes). */
  appliesWhen: string;
  /** If set, a not-specified high-severity finding is priced into the true cost. */
  costModel?: ChecklistCostModel;
}

export const EXCLUSION_CHECKLIST: ChecklistItem[] = [
  {
    id: "implant_brand",
    item: "Implant system named in writing",
    severity: "high",
    guidance:
      "A specific implant brand and system is named (e.g. Straumann BLX, Osstem TS, Nobel Biocare). " +
      "The base material alone — 'titanium implant' — names NO system and must be marked 'missing', " +
      "not vague. Use 'vague' only when a brand is gestured at without specifics (e.g. 'premium " +
      "imported implant', 'European brand').",
    appliesWhen: "Any quote that includes dental implants.",
  },
  {
    id: "crown_material",
    item: "Crown material named",
    severity: "high",
    guidance:
      "The crown material is named (e.g. zirconia, monolithic zirconia, IPS e.max, PFM). " +
      "Just 'crown' or 'porcelain crown' with no material class is vague.",
    appliesWhen: "Any quote that includes crowns, bridges or veneers.",
  },
  {
    id: "bone_graft",
    item: "Bone graft included and priced",
    severity: "high",
    guidance:
      "If implants are quoted, bone grafting / augmentation is either priced as a line item or " +
      "explicitly stated as included. 'If required, TBD' or 'quoted on the day' is vague — it is a " +
      "cost the patient may still owe. Absent entirely is missing.",
    appliesWhen: "Implant cases, especially upper posterior (molar) sites.",
    costModel: { benchmarkKey: "bone_graft", per: "implant" },
  },
  {
    id: "medications",
    item: "Medications included (antibiotics + pain relief)",
    severity: "high",
    guidance:
      "Post-surgical medications (e.g. amoxicillin course, analgesics, antiseptic rinse) are stated " +
      "as included or priced. Absent means the patient pays separately.",
    appliesWhen: "Any surgical dental case.",
    costModel: { benchmarkKey: "meds_course", per: "case" },
  },
  {
    id: "imaging",
    item: "Diagnostic imaging included (CBCT / panoramic)",
    severity: "high",
    guidance:
      "3D imaging (CBCT / cone-beam CT) or a panoramic X-ray for implant planning is included or " +
      "priced. Implants should not be placed without imaging; if the quote is silent, it is missing.",
    appliesWhen: "Implant and other surgical cases.",
    costModel: { benchmarkKey: "cbct", per: "case" },
  },
  {
    id: "follow_up",
    item: "Number of follow-up visits stated",
    severity: "high",
    guidance:
      "The quote states how many post-operative / follow-up visits are included (e.g. suture removal, " +
      "osseointegration check, crown fitting). A generic 'aftercare included' with no count is vague; " +
      "silence is missing.",
    appliesWhen: "Any surgical or multi-visit case.",
    costModel: { benchmarkKey: "follow_up_visit", per: "case", assumedVisits: 3 },
  },
  {
    id: "revision_policy",
    item: "Revision / complication policy in writing",
    severity: "high",
    guidance:
      "There is a written statement of what happens if a complication or failure occurs — who pays for " +
      "revision surgery, re-treatment, or replacement. Silence is missing.",
    appliesWhen: "Every quote.",
  },
  {
    id: "warranty",
    item: "Warranty terms in writing (duration + what is covered)",
    severity: "high",
    guidance:
      "A warranty with a stated duration AND scope (what it covers, what voids it). 'Warranty: yes' or " +
      "'guaranteed' with no term or scope is vague. No mention is missing.",
    appliesWhen: "Every quote.",
  },
  {
    id: "sedation_overage",
    item: "Sedation / hospital overage terms stated",
    severity: "medium",
    guidance:
      "If sedation or hospital admission may be used, the quote states the sedation fee and what happens " +
      "on cost overages (extra theatre time, unplanned admission). Silence is missing for surgical cases.",
    appliesWhen: "Surgical cases that may involve sedation or admission.",
  },
  {
    id: "crown_failure",
    item: "Stated policy if a crown or implant fails after month 4",
    severity: "high",
    guidance:
      "A concrete answer to 'what happens if this fails once I'm home' — e.g. remote review, cost of a " +
      "local repair, return-trip coverage. Silence is missing; this is the aftercare gap that bites.",
    appliesWhen: "Every quote (the home-again failure window).",
  },
];

/** Convenience lookup by id. */
export const CHECKLIST_BY_ID: Record<string, ChecklistItem> = Object.fromEntries(
  EXCLUSION_CHECKLIST.map((c) => [c.id, c]),
);

/**
 * The compact list injected into the analyze prompt. Kept terse so the model
 * spends tokens reading the document, not the instructions.
 */
export function checklistForPrompt(): string {
  return EXCLUSION_CHECKLIST.map(
    (c, i) => `${i + 1}. id="${c.id}" — ${c.item}\n   Applies: ${c.appliesWhen}\n   Specified means: ${c.guidance}`,
  ).join("\n");
}
