#!/usr/bin/env node
// Generate an image with the pinned IMAGE_MODEL (openai/gpt-image-2).
// Usage:
//   node scripts/generate-image.mjs "<prompt>" <output-path> [--aspect 16:9|1:1|9:16] [--quality low|medium|high] [--dry-run]
import { requireEnv } from "./lib/env.mjs";
import { parseArgs } from "./lib/args.mjs";
import { runModel, outputUrls, downloadTo, toRemote } from "./lib/replicate.mjs";
import { assertWithinBudget, logCost } from "./lib/costlog.mjs";

// Per-output-image price by `quality` tier, scraped from replicate.com/openai/gpt-image-2 (billingConfig).
const IMAGE_PRICE_USD = { low: 0.012, medium: 0.047, high: 0.128, auto: 0.128 };

const FORMAT_BY_EXT = { ".png": "png", ".jpg": "jpeg", ".jpeg": "jpeg", ".webp": "webp" };

function usage(msg) {
  if (msg) console.error(`Error: ${msg}`);
  console.error('Usage: node scripts/generate-image.mjs "<prompt>" <output-path> [--aspect 16:9|1:1|9:16] [--quality low|medium|high] [--dry-run]');
  process.exit(1);
}

async function main() {
  const model = requireEnv("IMAGE_MODEL");
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const [prompt, outputPath] = positionals;
  if (!prompt) usage("missing <prompt>");
  if (!outputPath) usage("missing <output-path>");

  const aspect = flags.aspect ?? "1:1";
  if (!["16:9", "1:1", "9:16"].includes(aspect)) usage(`bad --aspect: ${aspect}`);
  const quality = flags.quality ?? "high";
  if (!["low", "medium", "high"].includes(quality)) usage(`bad --quality: ${quality}`);

  const ext = (outputPath.match(/\.[a-z0-9]+$/i)?.[0] || ".png").toLowerCase();
  const output_format = FORMAT_BY_EXT[ext] ?? "png";

  const input = {
    prompt,
    aspect_ratio: aspect,
    quality,
    output_format,
    number_of_images: 1,
  };
  // --input <path-or-url>: img2img / edit mode (subject or frame reference)
  if (flags.input) input.input_images = [await toRemote(flags.input)];

  const estimatedCostUSD = IMAGE_PRICE_USD[quality] ?? IMAGE_PRICE_USD.auto;

  if (flags["dry-run"]) {
    console.log(JSON.stringify({ model, input, estimatedCostUSD }, null, 2));
    return;
  }

  assertWithinBudget(estimatedCostUSD);
  console.log(`[image] model=${model} quality=${quality} aspect=${aspect} -> ${outputPath}`);

  const prediction = await runModel(model, input);
  const urls = outputUrls(prediction.output);
  if (!urls.length) throw new Error(`No image URL in output: ${JSON.stringify(prediction.output)}`);

  const bytes = await downloadTo(urls[0], outputPath);
  console.log(`[image] wrote ${outputPath} (${(bytes / 1024).toFixed(1)} KB)`);

  await logCost({
    tool: "generate-image",
    model,
    params: { prompt, aspect_ratio: aspect, quality, output_format },
    estimatedCostUSD,
    outputPath,
  });
}

main().catch((err) => {
  console.error(`[image] FAILED: ${err.message}`);
  process.exit(1);
});
