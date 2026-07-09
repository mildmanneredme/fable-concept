import type { Dossier } from "@/lib/uiTypes";

/**
 * PLACEHOLDER dossier data — frontend dev fixture, clearly marked for swap.
 * INTEGRATION: replace with B1's src/data/dossiers.ts when it lands; reconcile
 * field names against the Dossier interface in src/lib/uiTypes.ts.
 *
 * All clinics are fictional. Dossiers publish POSITIVE verification evidence and
 * an honest `notVerified` list — never comparative disparagement (brand + legal).
 * Editorial images are optional; null renders a typographic spec-sheet header.
 */
export const placeholderDossiers: Dossier[] = [
  {
    id: "siam-smile",
    clinicName: "Siam Smile Institute",
    city: "Bangkok · Sukhumvit",
    image: null,
    imageAlt: "Treatment room, Siam Smile Institute (fictional sample clinic).",
    freshnessBadge: "PRICES VERIFIED JUN 2026",
    materials: [
      { label: "Implant system", value: "Straumann BLX" },
      { label: "Crown", value: "Monolithic zirconia" },
      { label: "Graft", value: "Geistlich Bio-Oss" },
    ],
    verified: [
      "Dental council registration sighted, June 2026",
      "Implant stock invoices reviewed: Straumann",
      "Warranty terms in writing: 5 years, material & workmanship",
      "Sterilization audit report dated May 2026",
    ],
    notVerified: [
      "Individual surgeon caseloads (not disclosed)",
      "Complication rates (no independent registry exists)",
    ],
  },
  {
    id: "chao-phraya",
    clinicName: "Chao Phraya International Dental",
    city: "Bangkok · Riverside",
    image: null,
    imageAlt: "Reception, Chao Phraya International Dental (fictional sample clinic).",
    freshnessBadge: "PRICES VERIFIED JUN 2026",
    materials: [
      { label: "Implant system", value: "Osstem TS III" },
      { label: "Crown", value: "Zirconia" },
      { label: "Graft", value: "Case-by-case (get a written cap)" },
    ],
    verified: [
      "Dental council registration sighted, June 2026",
      "Implant stock invoices reviewed: Osstem",
      "Warranty terms in writing: 3 years, fixtures only",
      "Airport transfer and hotel liaison confirmed included",
    ],
    notVerified: [
      "Bone-graft pricing (quoted as ‘if required’ — uncapped)",
      "Follow-up visit count (not stated on the quote)",
    ],
  },
  {
    id: "sukhumvit-33",
    clinicName: "Sukhumvit 33 Dental Studio",
    city: "Bangkok · Phrom Phong",
    image: null,
    imageAlt: "Studio interior, Sukhumvit 33 Dental Studio (fictional sample clinic).",
    freshnessBadge: "AWAITING VERIFICATION",
    materials: [
      { label: "Implant system", value: "Not named in writing" },
      { label: "Crown", value: "‘Ceramic’ — grade unconfirmed" },
      { label: "Graft", value: "Not priced" },
    ],
    verified: [
      "Business registration sighted, June 2026",
      "Consultation and panoramic imaging confirmed included",
    ],
    notVerified: [
      "Implant brand (declined to name in writing)",
      "Warranty term and scope (‘yes’ only)",
      "Medications and revision policy (absent from quote)",
    ],
  },
];
