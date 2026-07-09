import { NextResponse } from "next/server";
import { GEMINI_MODELS } from "@/lib/gemini";

// Concept-independent health/plumbing check. Confirms the server process can see
// GEMINI_API_KEY (loaded from the root .env via the site/.env.local symlink) without
// ever exposing the value.
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    ok: true,
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    models: GEMINI_MODELS,
  });
}
