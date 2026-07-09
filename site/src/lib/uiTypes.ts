/**
 * Frontend-owned UI types NOT covered by the shared contract in types.ts.
 *
 * INTEGRATION NOTE (for Agent B3):
 * - `Dossier` is the UI shape. B1's rich src/data/dossiers.ts is mapped into it
 *   inside dataSource.getDossiers() (the placeholder fixture has been removed).
 * - `SavingsBenchmark` is the shape the savings calculator consumes. B1's
 *   GET /api/benchmarks may return a superset/different shape (benchmarks.ts);
 *   map it into this type inside dataSource.ts (single-file change).
 */

export type HomeCountry = "US" | "UK" | "AU";

export interface Dossier {
  id: string;
  clinicName: string; // fictional sample clinic
  city: string;
  image: string | null; // editorial still (fictional); null → typographic placeholder
  imageAlt: string;
  freshnessBadge: string; // Plex Mono stamp, e.g. "PRICES VERIFIED JUN 2026"
  materials: Array<{ label: string; value: string }>;
  verified: string[]; // documents sighted / evidence confirmed
  notVerified: string[]; // the dossier admits what it has NOT checked — that is the brand
}

export interface SavingsProcedure {
  key: string;
  name: string;
  thailandTHB: { low: number; high: number };
  homeTHB: Record<HomeCountry, { low: number; high: number }>;
}

export interface SavingsBenchmark {
  freshnessLabel: string;
  fxNote: string;
  fx: Record<HomeCountry, { code: string; symbol: string; thbPerUnit: number }>;
  procedures: SavingsProcedure[];
  travelTHB: Record<HomeCountry, { flightsLow: number; flightsHigh: number }>;
  stayTHB: {
    hotelPerNightLow: number;
    hotelPerNightHigh: number;
    nightsLow: number;
    nightsHigh: number;
  };
  hiddenVisitsTHB: { low: number; high: number; note: string };
}
