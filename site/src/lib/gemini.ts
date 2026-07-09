import { GoogleGenAI } from "@google/genai";

/**
 * Server-only Gemini client + helpers.
 *
 * GEMINI_API_KEY is read from the environment. The root `.env` is symlinked into
 * `site/.env.local`, which Next.js loads automatically (server-side only).
 *
 * Model ids are rolling aliases that always resolve to the newest stable model in
 * that family (verified available July 2026 — see docs/infra-notes.md for the
 * concrete underlying ids).
 */
export const GEMINI_MODELS = {
  /** Fast chat / structured (JSON) output. */
  fast: "gemini-flash-latest",
  /** Highest-quality reasoning. */
  reasoning: "gemini-pro-latest",
  /** Image generation / editing. */
  image: "gemini-3-pro-image",
  /** Text embeddings. */
  embedding: "gemini-embedding-001",
} as const;

let client: GoogleGenAI | null = null;

/** Lazily constructs the shared client (throws only when actually used without a key). */
export function getGeminiClient(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set (expected via root .env -> site/.env.local)");
    }
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

/**
 * Generate a JSON object constrained to `schema` (a Gemini responseSchema).
 * Returns the parsed object typed as T.
 */
export async function generateJSON<T = unknown>(
  prompt: string,
  schema: unknown,
  model: string = GEMINI_MODELS.fast
): Promise<T> {
  const res = await getGeminiClient().models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      // Gemini's responseSchema is a Schema-shaped object; typed loosely here.
      responseSchema: schema as never,
    },
  });
  const text = res.text ?? "";
  if (!text) throw new Error("Gemini returned an empty response");
  return JSON.parse(text) as T;
}

/**
 * Stream plain text from Gemini as an async generator of string chunks.
 */
export async function* streamText(
  prompt: string,
  model: string = GEMINI_MODELS.fast
): AsyncGenerator<string> {
  const stream = await getGeminiClient().models.generateContentStream({
    model,
    contents: prompt,
  });
  for await (const chunk of stream) {
    const t = chunk.text;
    if (t) yield t;
  }
}
