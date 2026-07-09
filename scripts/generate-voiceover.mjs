#!/usr/bin/env node
// Generate a voiceover with ElevenLabs text-to-speech.
// Usage:
//   node scripts/generate-voiceover.mjs "<text>" <output.mp3> [--voice <id>] [--model <model_id>] [--dry-run]
// Default voice: ROB_VOICE_ID. Default model: eleven_multilingual_v2. Output: 44.1kHz mp3.
import { requireEnv } from "./lib/env.mjs";
import { parseArgs } from "./lib/args.mjs";
import { logCost } from "./lib/costlog.mjs";
import fs from "node:fs/promises";
import path from "node:path";

const OUTPUT_FORMAT = "mp3_44100_128"; // 44.1kHz, 128kbps mp3

function usage(msg) {
  if (msg) console.error(`Error: ${msg}`);
  console.error('Usage: node scripts/generate-voiceover.mjs "<text>" <output.mp3> [--voice <id>] [--model <model_id>] [--dry-run]');
  process.exit(1);
}

async function main() {
  const apiKey = requireEnv("ELEVENLABS_API_KEY");
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const [text, outputPath] = positionals;
  if (!text) usage("missing <text>");
  if (!outputPath) usage("missing <output.mp3>");

  const voiceId = flags.voice ? String(flags.voice) : requireEnv("ROB_VOICE_ID");
  const modelId = flags.model ? String(flags.model) : "eleven_multilingual_v2";

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=${OUTPUT_FORMAT}`;
  const body = { text, model_id: modelId };

  if (flags["dry-run"]) {
    console.log(JSON.stringify({ url, headers: ["xi-api-key: <redacted>", "Content-Type: application/json"], body }, null, 2));
    return;
  }

  console.log(`[voiceover] voice=${voiceId} model=${modelId} -> ${outputPath}`);
  const res = await fetch(url, {
    method: "POST",
    headers: { "xi-api-key": apiKey, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`ElevenLabs TTS failed ${res.status}: ${await res.text()}`);

  const buf = Buffer.from(await res.arrayBuffer());
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  const tmp = `${outputPath}.tmp-${process.pid}`;
  await fs.writeFile(tmp, buf);
  await fs.rename(tmp, outputPath);
  console.log(`[voiceover] wrote ${outputPath} (${(buf.length / 1024).toFixed(1)} KB)`);

  // ElevenLabs usage is character-quota based (negligible / free tier). Log at $0 for completeness.
  await logCost({
    tool: "generate-voiceover",
    model: modelId,
    params: { voiceId, chars: text.length, output_format: OUTPUT_FORMAT },
    estimatedCostUSD: 0,
    outputPath,
  });
}

main().catch((err) => {
  console.error(`[voiceover] FAILED: ${err.message}`);
  process.exit(1);
});
