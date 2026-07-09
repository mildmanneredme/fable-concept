import { NextResponse } from "next/server";
import { benchmarksPayload, estimateAllIn, type HomeCountry } from "@/data/benchmarks";

export const dynamic = "force-dynamic";

const COUNTRIES: HomeCountry[] = ["US", "UK", "AU"];

/**
 * GET /api/benchmarks
 *   -> full benchmark payload (bands, flights, hotel, FX, trip shapes).
 * GET /api/benchmarks?procedure=implant_crown&country=US
 *   -> that plus a deterministic savings estimate (no Gemini, ranges only).
 */
export function GET(req: Request) {
  const url = new URL(req.url);
  const procedure = url.searchParams.get("procedure");
  const countryParam = url.searchParams.get("country");

  const payload = benchmarksPayload();

  if (procedure && countryParam && COUNTRIES.includes(countryParam as HomeCountry)) {
    const estimate = estimateAllIn(procedure, countryParam as HomeCountry);
    if (!estimate) {
      return NextResponse.json(
        { error: "Unknown procedure/country combination for the estimator." },
        { status: 400 },
      );
    }
    return NextResponse.json({ ...payload, estimate });
  }

  return NextResponse.json(payload);
}
