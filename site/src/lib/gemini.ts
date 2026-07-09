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
 * A single content part. Either text or an inline binary file (PDF / image),
 * base64-encoded. `contents` accepts a plain string (shorthand for one text part)
 * or an ordered array of parts for multimodal (document + prompt) requests.
 */
export type Part = { text: string } | { inlineData: { mimeType: string; data: string } };
export type Contents = string | Part[];

/** Build a multimodal file part from raw bytes. Used for PDFs and photo uploads. */
export function filePart(bytes: Uint8Array | ArrayBuffer, mimeType: string): Part {
  const buf = bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : bytes;
  return { inlineData: { mimeType, data: Buffer.from(buf).toString("base64") } };
}

export interface GenOptions {
  model?: string;
  /** Temperature — kept ≤ 0.3 across the product for determinism / low hallucination. */
  temperature?: number;
  /** Optional system instruction. */
  system?: string;
}

/**
 * Generate a JSON object constrained to `schema` (a Gemini responseSchema).
 * `contents` may be a prompt string or multimodal parts (e.g. a PDF + instructions).
 * Returns the parsed object typed as T.
 */
export async function generateJSON<T = unknown>(
  contents: Contents,
  schema: unknown,
  opts: GenOptions = {}
): Promise<T> {
  const { model = GEMINI_MODELS.fast, temperature = 0.2, system } = opts;
  const res = await getGeminiClient().models.generateContent({
    model,
    contents: contents as never,
    config: {
      temperature,
      responseMimeType: "application/json",
      // Gemini's responseSchema is a Schema-shaped object; typed loosely here.
      responseSchema: schema as never,
      ...(system ? { systemInstruction: system } : {}),
    },
  });
  const text = res.text ?? "";
  if (!text) throw new Error("Gemini returned an empty response");
  return JSON.parse(text) as T;
}

/**
 * Stream plain text from Gemini as an async generator of string chunks.
 * `contents` may be a prompt string or multimodal parts (e.g. a Thai PDF + instructions).
 */
export async function* streamText(
  contents: Contents,
  opts: GenOptions = {}
): AsyncGenerator<string> {
  const { model = GEMINI_MODELS.fast, temperature = 0.2, system } = opts;
  const stream = await getGeminiClient().models.generateContentStream({
    model,
    contents: contents as never,
    config: {
      temperature,
      ...(system ? { systemInstruction: system } : {}),
    },
  });
  for await (const chunk of stream) {
    const t = chunk.text;
    if (t) yield t;
  }
}
