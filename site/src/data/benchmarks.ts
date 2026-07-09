/**
 * Sample benchmark data — Bangkok THB price bands plus US / UK / AU home-country
 * comparison bands and flight / hotel bands for the savings estimator.
 *
 * EVERYTHING HERE IS DEMO DATA. It is deliberately banded (ranges, never single
 * "precise" figures) and dated, per the brand's honesty rules — Thai medical
 * inflation runs ~14–15%/yr, so every band carries a freshness label and must be
 * disclosed as sample data wherever it surfaces. Not medical or financial advice.
 */

export type HomeCountry = "US" | "UK" | "AU";

export interface PriceBandTHB {
  lowTHB: number;
  highTHB: number;
}

export interface HomeMoneyBand {
  currency: "USD" | "GBP" | "AUD";
  low: number;
  high: number;
}

export interface ProcedureBenchmark {
  key: string;
  displayName: string;
  /** What the band is priced per, e.g. "per implant + crown", "per arch". */
  unit: string;
  bandTHB: PriceBandTHB;
  /** Home-country all-in bands for the SAME procedure, for the savings estimator. */
  homeBand?: Record<HomeCountry, HomeMoneyBand>;
  note?: string;
}

export const BENCHMARK_FRESHNESS = {
  verifiedLabel: "sample benchmark — demo data, June 2026",
  asOf: "2026-06",
  disclosure:
    "Sample benchmark data for demonstration. Ranges only, dated, not a quote and not medical or financial advice.",
} as const;

/** Bangkok procedure price bands (THB). Keys double as the true-cost ontology. */
export const PROCEDURE_BENCHMARKS: Record<string, ProcedureBenchmark> = {
  implant_crown: {
    key: "implant_crown",
    displayName: "Single implant + crown",
    unit: "per implant + crown",
    bandTHB: { lowTHB: 45000, highTHB: 85000 },
    homeBand: {
      US: { currency: "USD", low: 4500, high: 6500 },
      UK: { currency: "GBP", low: 2200, high: 3400 },
      AU: { currency: "AUD", low: 5000, high: 7000 },
    },
    note: "Comparable single-tooth implant + crown; excludes grafting and imaging.",
  },
  bone_graft: {
    key: "bone_graft",
    displayName: "Bone graft / ridge augmentation",
    unit: "per implant site",
    bandTHB: { lowTHB: 8000, highTHB: 25000 },
    note: "Commonly needed at upper posterior (molar) sites; often omitted from headline package prices.",
  },
  sinus_lift: {
    key: "sinus_lift",
    displayName: "Sinus lift (sinus augmentation)",
    unit: "per side",
    bandTHB: { lowTHB: 25000, highTHB: 45000 },
    note: "Frequently required for upper molar implants where sinus floor is low.",
  },
  zirconia_crown: {
    key: "zirconia_crown",
    displayName: "Zirconia crown",
    unit: "per crown",
    bandTHB: { lowTHB: 12000, highTHB: 18000 },
    homeBand: {
      US: { currency: "USD", low: 1000, high: 1800 },
      UK: { currency: "GBP", low: 600, high: 1100 },
      AU: { currency: "AUD", low: 1200, high: 2000 },
    },
  },
  root_canal: {
    key: "root_canal",
    displayName: "Root canal treatment",
    unit: "per tooth",
    bandTHB: { lowTHB: 8000, highTHB: 15000 },
    homeBand: {
      US: { currency: "USD", low: 900, high: 1600 },
      UK: { currency: "GBP", low: 500, high: 1000 },
      AU: { currency: "AUD", low: 1200, high: 2200 },
    },
  },
  full_arch: {
    key: "full_arch",
    displayName: "Full-arch restoration (implant bridge)",
    unit: "per arch",
    bandTHB: { lowTHB: 350000, highTHB: 650000 },
    homeBand: {
      US: { currency: "USD", low: 22000, high: 38000 },
      UK: { currency: "GBP", low: 14000, high: 25000 },
      AU: { currency: "AUD", low: 25000, high: 42000 },
    },
    note: "Per arch (e.g. all-on-4 / all-on-6). Bangkok range excludes flights and hotel.",
  },
  panoramic: {
    key: "panoramic",
    displayName: "Panoramic X-ray (OPG)",
    unit: "per scan",
    bandTHB: { lowTHB: 800, highTHB: 1500 },
  },
  cbct: {
    key: "cbct",
    displayName: "CBCT / CT scan (3D imaging)",
    unit: "per scan",
    bandTHB: { lowTHB: 3000, highTHB: 5000 },
    note: "3D imaging for implant planning; implants should not be placed without it.",
  },
  meds_course: {
    key: "meds_course",
    displayName: "Post-surgical medication course",
    unit: "per course",
    bandTHB: { lowTHB: 500, highTHB: 1500 },
    note: "Antibiotics (e.g. amoxicillin), analgesics and antiseptic rinse.",
  },
  follow_up_visit: {
    key: "follow_up_visit",
    displayName: "Follow-up / post-op visit",
    unit: "per visit",
    bandTHB: { lowTHB: 500, highTHB: 1000 },
    note: "Suture removal, osseointegration check, crown fitting review.",
  },
};

/** Round-trip economy flights to Bangkok, indicative home-currency bands. */
export const FLIGHT_BANDS: Record<HomeCountry, HomeMoneyBand & { roundTrip: true }> = {
  US: { currency: "USD", low: 900, high: 1700, roundTrip: true },
  UK: { currency: "GBP", low: 550, high: 1100, roundTrip: true },
  AU: { currency: "AUD", low: 700, high: 1500, roundTrip: true },
};

/** Bangkok mid-range accommodation, THB per night. */
export const HOTEL_BAND_THB: PriceBandTHB = { lowTHB: 1500, highTHB: 4500 };

/**
 * Indicative FX — THB per 1 unit of home currency, June 2026. For estimation only;
 * banks and cards apply their own rates. Dated on purpose.
 */
export const FX_THB_PER: Record<HomeCountry, { currency: "USD" | "GBP" | "AUD"; thbPerUnit: number }> = {
  US: { currency: "USD", thbPerUnit: 33 },
  UK: { currency: "GBP", thbPerUnit: 42 },
  AU: { currency: "AUD", thbPerUnit: 22 },
};

/**
 * Trip shape per procedure — how long you actually stay and how many trips it
 * really takes. Implants in particular need a second trip months later for the
 * permanent crown; the estimator surfaces this as "the visits nobody mentions".
 */
export interface TripShape {
  procedureKey: string;
  /** Bangkok procedure quantity a typical case involves (e.g. 2 implants). */
  typicalUnits: number;
  nightsPerTrip: number;
  trips: number;
  followUpVisits: number;
  note: string;
}

export const TRIP_SHAPES: Record<string, TripShape> = {
  implant_crown: {
    procedureKey: "implant_crown",
    typicalUnits: 2,
    nightsPerTrip: 7,
    trips: 2,
    followUpVisits: 3,
    note: "Two trips: surgery + healing, then a return visit 4–6 months later for the permanent crowns.",
  },
  full_arch: {
    procedureKey: "full_arch",
    typicalUnits: 1,
    nightsPerTrip: 10,
    trips: 2,
    followUpVisits: 4,
    note: "Two trips over 4–6 months; longer stays for surgery and final prosthesis.",
  },
  zirconia_crown: {
    procedureKey: "zirconia_crown",
    typicalUnits: 2,
    nightsPerTrip: 5,
    trips: 1,
    followUpVisits: 1,
    note: "Usually a single trip if no implants are involved.",
  },
  root_canal: {
    procedureKey: "root_canal",
    typicalUnits: 1,
    nightsPerTrip: 4,
    trips: 1,
    followUpVisits: 1,
    note: "Typically completed in one trip.",
  },
};

export interface SavingsEstimate {
  procedureKey: string;
  displayName: string;
  country: HomeCountry;
  currency: "USD" | "GBP" | "AUD";
  homeCost: { low: number; high: number };
  bangkok: {
    treatment: { low: number; high: number };
    hotel: { low: number; high: number };
    followUps: { low: number; high: number };
    flights: { low: number; high: number };
    allIn: { low: number; high: number };
  };
  savings: { low: number; high: number };
  assumptions: string[];
  disclosure: string;
}

const round = (n: number, step = 50) => Math.round(n / step) * step;

/**
 * Deterministic savings estimate — no Gemini, ranges only. Everything is derived
 * from the tables above so the client can compute the identical result offline.
 */
export function estimateAllIn(procedureKey: string, country: HomeCountry): SavingsEstimate | null {
  const proc = PROCEDURE_BENCHMARKS[procedureKey];
  const shape = TRIP_SHAPES[procedureKey];
  if (!proc || !proc.homeBand || !shape) return null;

  const fx = FX_THB_PER[country].thbPerUnit;
  const home = proc.homeBand[country];
  const flight = FLIGHT_BANDS[country];

  const units = shape.typicalUnits;
  // Home cost scales with units (e.g. 2 implants).
  const homeCost = { low: home.low * units, high: home.high * units };

  const treatmentTHB = { low: proc.bandTHB.lowTHB * units, high: proc.bandTHB.highTHB * units };
  const hotelTHB = {
    low: HOTEL_BAND_THB.lowTHB * shape.nightsPerTrip * shape.trips,
    high: HOTEL_BAND_THB.highTHB * shape.nightsPerTrip * shape.trips,
  };
  const followTHB = {
    low: PROCEDURE_BENCHMARKS.follow_up_visit.bandTHB.lowTHB * shape.followUpVisits,
    high: PROCEDURE_BENCHMARKS.follow_up_visit.bandTHB.highTHB * shape.followUpVisits,
  };

  const treatment = { low: round(treatmentTHB.low / fx), high: round(treatmentTHB.high / fx) };
  const hotel = { low: round(hotelTHB.low / fx), high: round(hotelTHB.high / fx) };
  const followUps = { low: round(followTHB.low / fx), high: round(followTHB.high / fx) };
  const flights = { low: flight.low * shape.trips, high: flight.high * shape.trips };

  const allIn = {
    low: treatment.low + hotel.low + followUps.low + flights.low,
    high: treatment.high + hotel.high + followUps.high + flights.high,
  };

  const savings = {
    low: Math.max(0, round(homeCost.low - allIn.high)),
    high: Math.max(0, round(homeCost.high - allIn.low)),
  };

  return {
    procedureKey,
    displayName: proc.displayName,
    country,
    currency: home.currency,
    homeCost,
    bangkok: { treatment, hotel, followUps, flights, allIn },
    savings,
    assumptions: [
      `Assumes a typical case of ${units} ${units === 1 ? "unit" : "units"} (${proc.unit}).`,
      `${shape.trips} trip(s), ${shape.nightsPerTrip} nights each. ${shape.note}`,
      `Includes ${shape.followUpVisits} follow-up visit(s) — the visits nobody mentions.`,
      `FX: 1 ${home.currency} ≈ ${fx} THB (indicative, ${BENCHMARK_FRESHNESS.asOf}).`,
    ],
    disclosure: BENCHMARK_FRESHNESS.disclosure,
  };
}

/** The full payload returned by GET /api/benchmarks. */
export function benchmarksPayload() {
  return {
    freshness: BENCHMARK_FRESHNESS,
    procedures: PROCEDURE_BENCHMARKS,
    flights: FLIGHT_BANDS,
    hotelPerNightTHB: HOTEL_BAND_THB,
    fx: FX_THB_PER,
    tripShapes: TRIP_SHAPES,
    /** Procedures the client can drive the estimator with (those with home bands). */
    estimatorProcedures: Object.values(PROCEDURE_BENCHMARKS)
      .filter((p) => p.homeBand && TRIP_SHAPES[p.key])
      .map((p) => ({ key: p.key, displayName: p.displayName })),
  };
}
