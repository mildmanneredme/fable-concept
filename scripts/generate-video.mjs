#!/usr/bin/env node
// Generate a video with the pinned CHEAP_VIDEO_MODEL (bytedance/seedance-1-pro-fast).
// Usage:
//   node scripts/generate-video.mjs "<prompt>" <output-path> [--duration 5|10] [--resolution 480p|720p|1080p] [--image <path-or-url>] [--aspect 16:9|9:16|1:1] [--dry-run]
import { requireEnv } from "./lib/env.mjs";
import { parseArgs } from "./lib/args.mjs";
import { runModel, outputUrls, downloadTo, toRemote } from "./lib/replicate.mjs";
import { assertWithinBudget, logCost } from "./lib/costlog.mjs";

// Per-second-of-output price by resolution, scraped from replicate.com/bytedance/seedance-1-pro-fast.
const VIDEO_PRICE_PER_SEC_USD = { "480p": 0.015, "720p": 0.025, "1080p": 0.06 };

function usage(msg) {
  if (msg) console.error(`Error: ${msg}`);
  console.error('Usage: node scripts/generate-video.mjs "<prompt>" <output-path> [--duration 5|10] [--resolution 480p|720p|1080p] [--image <path-or-url>] [--aspect 16:9|9:16|1:1] [--dry-run]');
  process.exit(1);
}

async function main() {
  const model = requireEnv("CHEAP_VIDEO_MODEL");
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const [prompt, outputPath] = positionals;
  if (!prompt) usage("missing <prompt>");
  if (!outputPath) usage("missing <output-path>");

  const duration = Number(flags.duration ?? 5);
  if (![5, 10].includes(duration)) usage(`bad --duration: ${flags.duration} (use 5 or 10)`);
  const resolution = flags.resolution ?? "1080p";
  if (!["480p", "720p", "1080p"].includes(resolution)) usage(`bad --resolution: ${resolution}`);
  const aspect = flags.aspect ?? "16:9";

  const input = {
    prompt,
    duration,
    resolution,
    aspect_ratio: aspect,
  };
  // First-frame conditioning: seedance supports image-to-video via `image`.
  // aspect_ratio is ignored by the model when an image is supplied.
  if (flags.image) {
    input.image = flags["dry-run"] ? String(flags.image) : await toRemote(String(flags.image));
  }

  const estimatedCostUSD = (VIDEO_PRICE_PER_SEC_USD[resolution] ?? 0.06) * duration;

  if (flags["dry-run"]) {
    console.log("[video] DRY RUN — would POST to Replicate:");
    console.log(JSON.stringify({ endpoint: `models/${model}/predictions`, input, estimatedCostUSD }, null, 2));
    return;
  }

  assertWithinBudget(estimatedCostUSD);
  console.log(`[video] model=${model} ${resolution} ${duration}s -> ${outputPath} (~$${estimatedCostUSD.toFixed(3)})`);

  const prediction = await runModel(model, input);
  const urls = outputUrls(prediction.output);
  if (!urls.length) throw new Error(`No video URL in output: ${JSON.stringify(prediction.output)}`);

  const bytes = await downloadTo(urls[0], outputPath);
  console.log(`[video] wrote ${outputPath} (${(bytes / 1024 / 1024).toFixed(2)} MB)`);

  await logCost({
    tool: "generate-video",
    model,
    params: { prompt, duration, resolution, aspect_ratio: aspect, image: flags.image ? String(flags.image) : undefined },
    estimatedCostUSD,
    outputPath,
  });
}

main().catch((err) => {
  console.error(`[video] FAILED: ${err.message}`);
  process.exit(1);
});
