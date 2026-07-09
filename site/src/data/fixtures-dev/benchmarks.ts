import type { SavingsBenchmark } from "@/lib/uiTypes";

/**
 * DEV FIXTURE — savings-calculator benchmark bands.
 * Honest ranges only, no fake precision. All figures in THB; converted to the
 * home currency at display time via `fx`. Numbers modelled on the concept doc's
 * documented bands (single implant+crown ฿45k–85k in Thailand vs ~$5k–6k US).
 *
 * INTEGRATION: B1 owns src/data/benchmarks.ts + GET /api/benchmarks. When that
 * lands, map its response into SavingsBenchmark inside dataSource.ts.
 */
export const devBenchmarks: SavingsBenchmark = {
  freshnessLabel: "sample benchmark — demo data, June 2026",
  fxNote: "Indicative FX, June 2026. For planning, not for payment.",
  fx: {
    US: { code: "USD", symbol: "$", thbPerUnit: 36 },
    UK: { code: "GBP", symbol: "£", thbPerUnit: 46 },
    AU: { code: "AUD", symbol: "A$", thbPerUnit: 24 },
  },
  procedures: [
    {
      key: "single_implant_crown",
      name: "Single implant + crown",
      thailandTHB: { low: 45000, high: 85000 },
      homeTHB: {
        US: { low: 180000, high: 216000 },
        UK: { low: 115000, high: 161000 },
        AU: { low: 120000, high: 168000 },
      },
    },
    {
      key: "two_implant_crown",
      name: "Two implants + crowns (upper molars)",
      thailandTHB: { low: 90000, high: 170000 },
      homeTHB: {
        US: { low: 360000, high: 430000 },
        UK: { low: 230000, high: 322000 },
        AU: { low: 240000, high: 336000 },
      },
    },
    {
      key: "full_arch",
      name: "Full-arch restoration (per arch)",
      thailandTHB: { low: 350000, high: 650000 },
      homeTHB: {
        US: { low: 900000, high: 1260000 },
        UK: { low: 600000, high: 900000 },
        AU: { low: 620000, high: 960000 },
      },
    },
    {
      key: "zirconia_crown",
      name: "Single zirconia crown",
      thailandTHB: { low: 12000, high: 18000 },
      homeTHB: {
        US: { low: 40000, high: 65000 },
        UK: { low: 28000, high: 46000 },
        AU: { low: 30000, high: 50000 },
      },
    },
    {
      key: "root_canal_crown",
      name: "Root canal + crown",
      thailandTHB: { low: 20000, high: 33000 },
      homeTHB: {
        US: { low: 70000, high: 110000 },
        UK: { low: 46000, high: 78000 },
        AU: { low: 50000, high: 84000 },
      },
    },
  ],
  travelTHB: {
    US: { flightsLow: 28000, flightsHigh: 58000 },
    UK: { flightsLow: 22000, flightsHigh: 42000 },
    AU: { flightsLow: 14000, flightsHigh: 30000 },
  },
  stayTHB: {
    hotelPerNightLow: 1400,
    hotelPerNightHigh: 3800,
    nightsLow: 5,
    nightsHigh: 10,
  },
  hiddenVisitsTHB: {
    low: 2500,
    high: 12000,
    note: "The follow-up visits, medications and one contingency day nobody quotes for.",
  },
};
