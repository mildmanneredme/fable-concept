/**
 * Sample clinic dossiers — the "verified dossier" product surface (Exhibit E).
 *
 * ALL THREE CLINICS ARE FICTIONAL and every dossier is demo data. The dossiers
 * publish ONLY positive verification evidence (documents sighted, materials
 * confirmed, warranty in writing) and an honest `notVerified` list — never a
 * comparative verdict on a named clinic. This is deliberate: it is the brand's
 * legal posture (Thailand's plaintiff-friendly criminal defamation regime) and
 * its trust posture (we disclose what we have NOT checked).
 */

export type FreshnessTone = "fresh" | "aging" | "stale";

export interface FreshnessBadge {
  /** Plex-Mono stamp text, e.g. "PRICES VERIFIED JUN 2026". */
  label: string;
  /** ISO-ish year-month the evidence was gathered. */
  asOf: string;
  tone: FreshnessTone;
}

export interface VerificationEvidence {
  /** What was checked, e.g. "Dental council registration sighted". */
  label: string;
  /** Supporting detail — the specific document or observation. */
  detail: string;
  /** When it was verified. */
  date: string;
}

export interface MaterialRecord {
  category: "implant_system" | "crown_material" | "graft_material" | "sterilization" | "imaging";
  name: string;
  /** How it was documented (invoice, stock, catalogue sighted). */
  evidence: string;
}

export interface Dossier {
  id: string;
  clinicName: string;
  /** Fictional but plausible Bangkok area. */
  area: string;
  isSample: true;
  /** One-line positioning, neutral. */
  summary: string;
  freshness: FreshnessBadge[];
  verification: VerificationEvidence[];
  materials: MaterialRecord[];
  /** Warranty terms exactly as documented in writing. */
  warrantyInWriting: string | null;
  /** Honest list of what has NOT been verified — the dossier admits its gaps. */
  notVerified: string[];
  /** Mandatory sample-data disclosure surfaced with every dossier. */
  disclosure: string;
}

const DISCLOSURE = "Sample data. Fictional clinic for demonstration.";

export const DOSSIERS: Dossier[] = [
  {
    id: "siam-smile-institute",
    clinicName: "Siam Smile Institute",
    area: "Ratchaprasong, Bangkok",
    isSample: true,
    summary:
      "Implant-focused practice; documentation complete on materials, warranty and sterilization at last review.",
    freshness: [
      { label: "PRICES VERIFIED JUN 2026", asOf: "2026-06", tone: "fresh" },
      { label: "MATERIALS VERIFIED JUN 2026", asOf: "2026-06", tone: "fresh" },
      { label: "STERILIZATION AUDIT MAY 2026", asOf: "2026-05", tone: "fresh" },
    ],
    verification: [
      {
        label: "Thai Dental Council registration sighted",
        detail: "Practice and two treating dentists registered; registration certificates photographed on site.",
        date: "2026-06",
      },
      {
        label: "Implant stock invoices reviewed",
        detail: "Straumann BLX purchase invoices from authorised regional distributor, dated within 12 months.",
        date: "2026-06",
      },
      {
        label: "Warranty terms in writing: 5 years",
        detail: "Signed warranty schedule covering implant fixture and crown, with named exclusions.",
        date: "2026-06",
      },
      {
        label: "Sterilization audit report dated 2026-05",
        detail: "Class B autoclave cycle logs and spore-test records sighted for the prior quarter.",
        date: "2026-05",
      },
    ],
    materials: [
      { category: "implant_system", name: "Straumann BLX (Roxolid, SLActive)", evidence: "Distributor invoices sighted" },
      { category: "crown_material", name: "Monolithic zirconia", evidence: "Lab spec sheet on file" },
      { category: "graft_material", name: "Bio-Oss xenograft", evidence: "Stock and lot records sighted" },
      { category: "imaging", name: "In-clinic CBCT (cone-beam CT)", evidence: "Equipment observed on site" },
      { category: "sterilization", name: "Class B autoclave + spore testing", evidence: "Cycle logs reviewed" },
    ],
    warrantyInWriting:
      "5-year written warranty on implant fixture and crown; covers failure of osseointegration and material defects. Excludes damage from smoking and missed maintenance visits.",
    notVerified: [
      "Individual surgeon complication rates (not independently audited).",
      "Long-term outcomes beyond the current warranty period.",
      "Anaesthesia / sedation provider credentials (pending next site visit).",
    ],
    disclosure: DISCLOSURE,
  },
  {
    id: "sukhumvit-33-dental-studio",
    clinicName: "Sukhumvit 33 Dental Studio",
    area: "Sukhumvit, Bangkok",
    isSample: true,
    summary:
      "Cosmetic-forward studio with attractive package pricing; materials and warranty documentation incomplete at last review.",
    freshness: [
      { label: "PRICES VERIFIED APR 2026", asOf: "2026-04", tone: "aging" },
      { label: "MATERIALS: PARTIAL", asOf: "2026-04", tone: "aging" },
    ],
    verification: [
      {
        label: "Thai Dental Council registration sighted",
        detail: "Practice registration certificate photographed; principal dentist registered.",
        date: "2026-04",
      },
      {
        label: "Crown lab confirmed",
        detail: "Zirconia crown work confirmed with a named external dental laboratory.",
        date: "2026-04",
      },
    ],
    materials: [
      { category: "crown_material", name: "Zirconia (lab-confirmed)", evidence: "Lab confirmation on file" },
      { category: "imaging", name: "Panoramic X-ray on site", evidence: "Equipment observed" },
    ],
    warrantyInWriting: null,
    notVerified: [
      "Implant system brand — package quotes state 'titanium implant' only; no distributor invoice provided.",
      "Bone graft material and pricing — not documented.",
      "Written warranty terms — none supplied; verbal 'guarantee' only.",
      "Sterilization audit — not yet reviewed.",
      "CBCT / 3D imaging availability — not confirmed.",
    ],
    disclosure: DISCLOSURE,
  },
  {
    id: "chao-phraya-international-dental",
    clinicName: "Chao Phraya International Dental",
    area: "Charoen Nakhon, Bangkok",
    isSample: true,
    summary:
      "International-patient department with strong process documentation; some treatment-plan items quoted as conditional.",
    freshness: [
      { label: "PRICES VERIFIED MAY 2026", asOf: "2026-05", tone: "fresh" },
      { label: "MATERIALS VERIFIED MAY 2026", asOf: "2026-05", tone: "fresh" },
      { label: "STERILIZATION AUDIT FEB 2026", asOf: "2026-02", tone: "aging" },
    ],
    verification: [
      {
        label: "Thai Dental Council registration sighted",
        detail: "Hospital dental department registration and three treating dentists registered.",
        date: "2026-05",
      },
      {
        label: "Implant stock invoices reviewed: Osstem",
        detail: "Osstem TS purchase invoices from authorised distributor sighted, dated within 9 months.",
        date: "2026-05",
      },
      {
        label: "Warranty terms in writing: 3 years",
        detail: "Written 3-year warranty on implant fixture; crown covered separately for 2 years.",
        date: "2026-05",
      },
      {
        label: "International-patient coordination process reviewed",
        detail: "Written airport transfer and interpreter protocol; itemised billing procedure sighted.",
        date: "2026-05",
      },
    ],
    materials: [
      { category: "implant_system", name: "Osstem TS III", evidence: "Distributor invoices sighted" },
      { category: "crown_material", name: "Zirconia", evidence: "Lab spec sheet on file" },
      { category: "imaging", name: "In-hospital CBCT", evidence: "Equipment observed on site" },
      { category: "sterilization", name: "Central sterile services department", evidence: "Audit report Feb 2026 sighted" },
    ],
    warrantyInWriting:
      "3-year written warranty on implant fixture; 2-year warranty on crown. Conditional items (e.g. bone graft) priced separately after assessment.",
    notVerified: [
      "Bone graft need and cost — quoted as 'if required, TBD', not confirmed pre-travel.",
      "Number of included follow-up visits — not stated in the sample quote.",
      "Sterilization audit is from February 2026 — due for refresh.",
    ],
    disclosure: DISCLOSURE,
  },
];

export const DOSSIER_BY_ID: Record<string, Dossier> = Object.fromEntries(
  DOSSIERS.map((d) => [d.id, d]),
);
