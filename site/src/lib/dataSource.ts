/**
 * dataSource — the single seam between the UI and its data.
 *
 * INTEGRATION (Agent B3): flip USE_FIXTURES to false to route every call at the
 * real API routes (/api/analyze, /api/compare, /api/copilot, /api/records,
 * /api/benchmarks). The function signatures below are the contract the UI codes
 * against; only the bodies change. When B1's recorded fixtures land at
 * src/data/fixtures/*, either point the imports here at them or just flip the
 * flag. Nothing else in the component tree needs to change.
 */
import type {
  QuoteAnalysis,
  QuoteComparison,
  ConsultationBrief,
} from "@/lib/types";
import type { SavingsBenchmark, Dossier } from "@/lib/uiTypes";

import analyzeS1 from "@/data/fixtures-dev/analyze-s1.json";
import analyzeS2 from "@/data/fixtures-dev/analyze-s2.json";
import analyzeS3 from "@/data/fixtures-dev/analyze-s3.json";
import compareFixture from "@/data/fixtures-dev/compare.json";
import copilotFixture from "@/data/fixtures-dev/copilot.json";
import { devRecordsLetter } from "@/data/fixtures-dev/records";
import { devBenchmarks } from "@/data/fixtures-dev/benchmarks";
import { placeholderDossiers } from "@/data/fixtures-dev/dossiers.placeholder";

/** Flip to false at integration time. */
export const USE_FIXTURES = true;

export type SampleId = "s1" | "s2" | "s3";

const analysisBySample: Record<SampleId, QuoteAnalysis> = {
  s1: analyzeS1 as unknown as QuoteAnalysis,
  s2: analyzeS2 as unknown as QuoteAnalysis,
  s3: analyzeS3 as unknown as QuoteAnalysis,
};

/** Tiny delay so the UI's staged reveal reads like a real call, not an instant swap. */
const settle = (ms = 260) => new Promise((r) => setTimeout(r, ms));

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
  if (!res.ok) throw new Error(`analyze failed: ${res.status}`);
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
  if (!res.ok) throw new Error(`analyze failed: ${res.status}`);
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
 * Returns the full GP-ready letter as text. The UI types it in char-by-char to
 * mimic a stream. B3 can swap this for a true SSE/chunked reader without
 * touching the component (it already renders progressively).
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
export async function getBenchmarks(): Promise<SavingsBenchmark> {
  if (USE_FIXTURES) return devBenchmarks;
  try {
    const res = await fetch("/api/benchmarks");
    if (!res.ok) throw new Error(String(res.status));
    // NOTE: map B1's benchmark shape → SavingsBenchmark here at integration.
    return (await res.json()) as SavingsBenchmark;
  } catch {
    return devBenchmarks; // honest local fallback
  }
}

// --- Dossiers (static; served from bundle either way) ----------------------
export function getDossiers(): Dossier[] {
  return placeholderDossiers;
}
