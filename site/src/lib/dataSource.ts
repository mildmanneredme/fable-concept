/**
 * dataSource — the single seam between the UI and its data.
 *
 * INTEGRATION (Agent B3): USE_FIXTURES is now false, so every interactive call
 * routes at the real API routes (/api/analyze, /api/compare, /api/copilot,
 * /api/records, /api/benchmarks). The fixture branches below are retained only
 * as an honest offline dev fallback (and are dead while the flag is false).
 *
 * Two non-interactive exhibits (Section D's canonical three-quote comparison)
 * read B1's RECORDED real-Gemini outputs from src/data/fixtures/* via
 * recordedAnalysis()/recordedComparison() — deterministic, so the page renders
 * instantly without firing four live Gemini calls on every load. The hero
 * analyzer, copilot, records bridge and savings estimator all run live.
 */
import type {
  QuoteAnalysis,
  QuoteComparison,
  ConsultationBrief,
} from "@/lib/types";
import type {
  SavingsBenchmark,
  SavingsProcedure,
  Dossier,
  HomeCountry,
} from "@/lib/uiTypes";
import { DOSSIERS } from "@/data/dossiers";

// --- Dev fixtures (offline fallback while USE_FIXTURES=true) ----------------
import analyzeS1 from "@/data/fixtures-dev/analyze-s1.json";
import analyzeS2 from "@/data/fixtures-dev/analyze-s2.json";
import analyzeS3 from "@/data/fixtures-dev/analyze-s3.json";
import compareFixture from "@/data/fixtures-dev/compare.json";
import copilotFixture from "@/data/fixtures-dev/copilot.json";
import { devRecordsLetter } from "@/data/fixtures-dev/records";
import { devBenchmarks } from "@/data/fixtures-dev/benchmarks";

// --- Recorded real-Gemini fixtures (Section D static exhibit) --------------
import recordedS1 from "@/data/fixtures/analyze-s1.json";
import recordedS2 from "@/data/fixtures/analyze-s2.json";
import recordedS3 from "@/data/fixtures/analyze-s3.json";
import recordedCompare from "@/data/fixtures/compare.json";

/** Flip to true to develop offline against fixtures without a Gemini key. */
export const USE_FIXTURES = false;

export type SampleId = "s1" | "s2" | "s3";

const analysisBySample: Record<SampleId, QuoteAnalysis> = {
  s1: analyzeS1 as unknown as QuoteAnalysis,
  s2: analyzeS2 as unknown as QuoteAnalysis,
  s3: analyzeS3 as unknown as QuoteAnalysis,
};

/** Tiny delay so the UI's staged reveal reads like a real call, not an instant swap. */
const settle = (ms = 260) => new Promise((r) => setTimeout(r, ms));

/**
 * Pull the server's specific error copy out of a non-OK response so the UI can show
 * it (413 "File too large", 422 "This doesn't look like a … quote" + reason) instead
 * of one generic string. Falls back to `fallback` if the body isn't JSON.
 */
async function errorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string; reason?: string };
    const msg = typeof body.error === "string" && body.error ? body.error : fallback;
    return body.reason ? `${msg} ${body.reason}` : msg;
  } catch {
    return fallback;
  }
}

// --- Quote analysis (hero) -------------------------------------------------
export async function analyzeSample(id: SampleId): Promise<QuoteAnalysis> {
  if (USE_FIXTURES) {
    await settle();
    return analysisBySample[id];
  }
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sampleId: id }),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `analyze failed: ${res.status}`));
  return (await res.json()) as QuoteAnalysis;
}

export async function analyzeFile(file: File): Promise<QuoteAnalysis> {
  if (USE_FIXTURES) {
    await settle(600);
    // Uploads demo to the "cheapest-looking" case so the flags land.
    return { ...analysisBySample.s2, sourceLabel: "Uploaded quote", isSample: false };
  }
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/analyze", { method: "POST", body: form });
  if (!res.ok) {
    throw new Error(
      await errorMessage(res, "This file isn't readable as a quote. Try a PDF or a photo of the printed page."),
    );
  }
  return (await res.json()) as QuoteAnalysis;
}

// --- Comparison ------------------------------------------------------------
export async function compareQuotes(
  analyses: QuoteAnalysis[]
): Promise<QuoteComparison> {
  if (USE_FIXTURES) {
    await settle(400);
    // Fixture holds all three; trim rows/quotes to however many were analyzed,
    // preserving order, so a 2-quote compare renders correctly too.
    const base = compareFixture as unknown as QuoteComparison;
    const labels = analyses.map((a) => a.sourceLabel);
    const idx = labels
      .map((l) => base.quotes.findIndex((q) => q.sourceLabel === l))
      .filter((i) => i >= 0);
    if (idx.length < 2) return base;
    return {
      quotes: idx.map((i) => base.quotes[i]),
      rows: base.rows.map((row) => ({
        ...row,
        perQuote: idx.map((i) => row.perQuote[i]),
      })),
      verdictNote: base.verdictNote,
    };
  }
  const res = await fetch("/api/compare", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ analyses }),
  });
  if (!res.ok) throw new Error(`compare failed: ${res.status}`);
  return (await res.json()) as QuoteComparison;
}

// --- Consultation copilot --------------------------------------------------
export async function getConsultationBrief(
  analysis: QuoteAnalysis
): Promise<ConsultationBrief> {
  if (USE_FIXTURES) {
    await settle(400);
    return copilotFixture as unknown as ConsultationBrief;
  }
  const res = await fetch("/api/copilot", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ analysis }),
  });
  if (!res.ok) throw new Error(`copilot failed: ${res.status}`);
  return (await res.json()) as ConsultationBrief;
}

// --- Records bridge --------------------------------------------------------
/**
 * Returns the full GP-ready letter as text. The route streams (SSE-style
 * chunked) real Gemini output; `res.text()` drains the stream to completion,
 * and the UI types it in char-by-char to render progressively. Swapping to an
 * incremental reader is possible without touching the component.
 */
export async function getRecordsLetter(
  sampleId = "thai-discharge-1"
): Promise<string> {
  if (USE_FIXTURES) {
    await settle(300);
    return devRecordsLetter;
  }
  const res = await fetch("/api/records", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sampleId }),
  });
  if (!res.ok) throw new Error(`records failed: ${res.status}`);
  return await res.text();
}

// --- Savings benchmark -----------------------------------------------------
/** Minimal view of GET /api/benchmarks (B1's benchmarksPayload) that we map. */
interface LiveHomeBand {
  currency: string;
  low: number;
  high: number;
}
interface LiveProcedure {
  key: string;
  displayName: string;
  unit: string;
  bandTHB: { lowTHB: number; highTHB: number };
  homeBand?: Record<HomeCountry, LiveHomeBand>;
}
interface LiveBenchmarksPayload {
  freshness: { verifiedLabel: string; asOf: string; disclosure: string };
  procedures: Record<string, LiveProcedure>;
  flights: Record<HomeCountry, LiveHomeBand>;
  hotelPerNightTHB: { lowTHB: number; highTHB: number };
  fx: Record<HomeCountry, { currency: string; thbPerUnit: number }>;
  tripShapes: Record<string, { typicalUnits: number; nightsPerTrip: number; trips: number; followUpVisits: number }>;
}

const COUNTRIES: HomeCountry[] = ["US", "UK", "AU"];
const FX_SYMBOL: Record<HomeCountry, string> = { US: "$", UK: "£", AU: "A$" };

/**
 * Map B1's canonical benchmark payload (home bands in home currency, THB Bangkok
 * bands) into the SavingsBenchmark the calculator consumes (all THB, converted
 * to the home currency at display via fx). A synthesized "two implants + crowns"
 * row leads, matching the site's upper-molar case narrative, then the single-unit
 * estimator-eligible procedures.
 */
function mapBenchmarks(p: LiveBenchmarksPayload): SavingsBenchmark {
  const fx = Object.fromEntries(
    COUNTRIES.map((c) => [c, { code: p.fx[c].currency, symbol: FX_SYMBOL[c], thbPerUnit: p.fx[c].thbPerUnit }])
  ) as SavingsBenchmark["fx"];

  const homeTHB = (proc: LiveProcedure, units: number) =>
    Object.fromEntries(
      COUNTRIES.map((c) => {
        const hb = proc.homeBand?.[c];
        const thb = hb
          ? { low: Math.round(hb.low * p.fx[c].thbPerUnit * units), high: Math.round(hb.high * p.fx[c].thbPerUnit * units) }
          : { low: proc.bandTHB.lowTHB * units, high: proc.bandTHB.highTHB * units };
        return [c, thb];
      })
    ) as Record<HomeCountry, { low: number; high: number }>;

  const procedures: SavingsProcedure[] = [];
  const implant = p.procedures.implant_crown;
  if (implant) {
    procedures.push({
      key: "two_implant_crown",
      name: "Two implants + crowns (upper molars)",
      thailandTHB: { low: implant.bandTHB.lowTHB * 2, high: implant.bandTHB.highTHB * 2 },
      homeTHB: homeTHB(implant, 2),
    });
  }
  for (const proc of Object.values(p.procedures)) {
    if (!proc.homeBand || !p.tripShapes[proc.key]) continue;
    procedures.push({
      key: proc.key,
      name: proc.displayName,
      thailandTHB: { low: proc.bandTHB.lowTHB, high: proc.bandTHB.highTHB },
      homeTHB: homeTHB(proc, 1),
    });
  }

  const travelTHB = Object.fromEntries(
    COUNTRIES.map((c) => [c, {
      flightsLow: Math.round(p.flights[c].low * p.fx[c].thbPerUnit),
      flightsHigh: Math.round(p.flights[c].high * p.fx[c].thbPerUnit),
    }])
  ) as SavingsBenchmark["travelTHB"];

  return {
    freshnessLabel: p.freshness.verifiedLabel,
    fxNote: `Indicative FX, ${p.freshness.asOf}. For planning, not for payment.`,
    fx,
    procedures: procedures.length ? procedures : devBenchmarks.procedures,
    travelTHB,
    stayTHB: {
      hotelPerNightLow: p.hotelPerNightTHB.lowTHB,
      hotelPerNightHigh: p.hotelPerNightTHB.highTHB,
      nightsLow: 5,
      nightsHigh: 10,
    },
    hiddenVisitsTHB: {
      low: 2500,
      high: 12000,
      note: "The follow-up visits, medications and one contingency day nobody quotes for.",
    },
  };
}

export async function getBenchmarks(): Promise<SavingsBenchmark> {
  if (USE_FIXTURES) return devBenchmarks;
  try {
    const res = await fetch("/api/benchmarks");
    if (!res.ok) throw new Error(String(res.status));
    return mapBenchmarks((await res.json()) as LiveBenchmarksPayload);
  } catch {
    return devBenchmarks; // honest local fallback
  }
}

// --- Dossiers (static; served from bundle either way) ----------------------
const MATERIAL_LABEL: Record<string, string> = {
  implant_system: "Implant system",
  crown_material: "Crown",
  graft_material: "Graft",
  sterilization: "Sterilization",
  imaging: "Imaging",
};

/** Map B1's rich src/data/dossiers.ts records into the UI's Dossier shape. */
export function getDossiers(): Dossier[] {
  return DOSSIERS.map((d) => ({
    id: d.id,
    clinicName: d.clinicName,
    city: d.area,
    image: null,
    imageAlt: `${d.clinicName} — fictional sample clinic for demonstration.`,
    freshnessBadge: d.freshness[0]?.label ?? "SAMPLE DOSSIER",
    materials: d.materials.map((m) => ({
      label: MATERIAL_LABEL[m.category] ?? m.category,
      value: m.name,
    })),
    verified: d.verification.map((v) => v.label),
    notVerified: d.notVerified,
  }));
}

// --- Recorded exhibit data (Section D — canonical, deterministic) ----------
const recordedAnalyses: Record<SampleId, QuoteAnalysis> = {
  s1: recordedS1 as unknown as QuoteAnalysis,
  s2: recordedS2 as unknown as QuoteAnalysis,
  s3: recordedS3 as unknown as QuoteAnalysis,
};

/** A recorded real-Gemini analysis for the static true-cost exhibit. */
export function recordedAnalysis(id: SampleId): QuoteAnalysis {
  return recordedAnalyses[id];
}

/** The recorded three-quote comparison for the static true-cost exhibit. */
export function recordedComparison(): QuoteComparison {
  return recordedCompare as unknown as QuoteComparison;
}
