import { NextResponse } from "next/server";
import { streamText, filePart, GEMINI_MODELS, type Part } from "@/lib/gemini";
import {
  readBody,
  loadSampleFile,
  ACCEPTED_MIME,
  MAX_UPLOAD_BYTES,
  type UploadedFile,
} from "@/lib/request";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const HEADER = [
  "PATIENTSIDE RECORDS BRIDGE",
  "Prepared by Patientside Records Bridge — for clinical review by your practitioner.",
  "————————————————————————————————————————",
  "",
  "",
].join("\n");

function recordsPrompt(): string {
  return [
    "You are Patientside's Records Bridge. The attached document is a Thai-language dental",
    "discharge / treatment summary. Convert it into a GP-ready letter in clear clinical ENGLISH,",
    "addressed to the patient's home dentist or GP, so they can continue care.",
    "",
    "Write the ENTIRE letter in English using the Latin alphabet only. Do NOT output any Thai",
    "script — romanize or translate any Thai names (including the clinic name). Keep numbers, drug",
    "names and lot codes exactly as printed. If the clinic name is marked as a sample/fictional",
    "clinic (e.g. a '(sample)' or 'fictional' parenthetical), preserve that marker in English.",
    "",
    "Include, ONLY where the document states them:",
    "- The procedure performed (teeth/sites, surgery type).",
    "- Materials used and any lot / batch numbers (transcribe lot numbers exactly).",
    "- Medications with dosage, frequency and duration (use the English drug name, e.g. Amoxicillin).",
    "- The follow-up protocol and appointment schedule.",
    "- Red-flag symptoms to watch for, 'per the treating provider's instructions'.",
    "",
    "Do NOT invent anything not in the document. If a detail is not stated, leave it out.",
    "Structure it as a short professional letter with clear headings. Do not include a header",
    "banner (one is added for you). End with: 'Source: Thai-language discharge summary (sample).",
    "Flagged for your review — not medical advice.'",
  ].join("\n");
}

export async function POST(req: Request) {
  let file: UploadedFile;
  try {
    const body = await readBody(req);
    if (body.file) {
      file = body.file;
      if (!ACCEPTED_MIME.includes(file.mimeType)) {
        return NextResponse.json({ error: "This file isn't readable. Try a PDF or a photo." }, { status: 415 });
      }
      if (file.bytes.byteLength === 0 || file.bytes.byteLength > MAX_UPLOAD_BYTES) {
        return NextResponse.json({ error: "File empty or too large (max 10MB)." }, { status: 415 });
      }
    } else {
      const sampleId = String(body.json.sampleId ?? "");
      if (sampleId !== "thai-discharge-1") {
        return NextResponse.json(
          { error: "Provide a file upload or sampleId 'thai-discharge-1'." },
          { status: 400 },
        );
      }
      file = await loadSampleFile("thai-discharge-1.pdf");
    }
  } catch {
    return NextResponse.json({ error: "Could not read the request." }, { status: 400 });
  }

  const parts: Part[] = [filePart(file.bytes, file.mimeType), { text: recordsPrompt() }];
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(HEADER));
      try {
        for await (const chunk of streamText(parts, {
          model: GEMINI_MODELS.reasoning,
          temperature: 0.3,
        })) {
          controller.enqueue(encoder.encode(chunk));
        }
      } catch {
        controller.enqueue(
          encoder.encode("\n\n[The records bridge is temporarily unavailable. Please try again.]"),
        );
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
