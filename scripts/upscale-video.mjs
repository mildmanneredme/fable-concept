#!/usr/bin/env node
// Upscale a video with the pinned VIDEO_UPSCALER (bytedance/video-upscaler).
// Usage:
//   node scripts/upscale-video.mjs <input-video-path-or-url> <output-path> \
//     [--resolution 720p|1080p|2k|4k] [--fps 24|30|60|120] [--scene aigc|short_series|ugc|old_film|common] \
//     [--tier standard|pro] [--duration <seconds-for-cost-estimate>] [--dry-run]
import { requireEnv } from "./lib/env.mjs";
import { parseArgs } from "./lib/args.mjs";
import { runModel, outputUrls, downloadTo, toRemote } from "./lib/replicate.mjs";
import { assertWithinBudget, logCost } from "./lib/costlog.mjs";

// Per-second-of-output price, scraped from replicate.com/bytedance/video-upscaler (billingConfig).
// Keyed as PRICE[tier][resolution] = { lte30, gt30 } USD/sec of output video.
const PRICE = {
  standard: {
    "720p": { lte30: 0.003443, gt30: 0.006887 },
    "1080p": { lte30: 0.006887, gt30: 0.013773 },
    "2k": { lte30: 0.013773, gt30: 0.027548 },
    "4k": { lte30: 0.027548, gt30: 0.055097 },
  },
  pro: {
    "720p": { lte30: 0.034435, gt30: 0.06887 },
    "1080p": { lte30: 0.06887, gt30: 0.137742 },
    "2k": { lte30: 0.137742, gt30: 0.275482 },
    "4k": { lte30: 0.275482, gt30: 0.550965 },
  },
};

function usage(msg) {
  if (msg) console.error(`Error: ${msg}`);
  console.error("Usage: node scripts/upscale-video.mjs <input-video-path-or-url> <output-path> [--resolution 720p|1080p|2k|4k] [--fps 24|30|60|120] [--scene aigc|short_series|ugc|old_film|common] [--tier standard|pro] [--duration <sec>] [--dry-run]");
  process.exit(1);
}

async function main() {
  const model = requireEnv("VIDEO_UPSCALER");
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const [inputVideo, outputPath] = positionals;
  if (!inputVideo) usage("missing <input-video-path-or-url>");
  if (!outputPath) usage("missing <output-path>");

  const target_resolution = flags.resolution ?? "4k";
  if (!["720p", "1080p", "2k", "4k"].includes(target_resolution)) usage(`bad --resolution: ${target_resolution}`);
  const target_fps = Number(flags.fps ?? 60);
  if (![24, 30, 60, 120].includes(target_fps)) usage(`bad --fps: ${flags.fps}`);
  const scene = flags.scene ?? "aigc";
  const processing_type = flags.tier ?? "standard";
  if (!["standard", "pro"].includes(processing_type)) usage(`bad --tier: ${processing_type}`);

  // Cost = perSecondOfOutput * outputDurationSeconds. Output duration ~= input duration;
  // pass --duration for an accurate estimate (defaults to 5s, conservative).
  const durationSec = Number(flags.duration ?? 5);
  const band = target_fps > 30 ? "gt30" : "lte30";
  const perSec = PRICE[processing_type][target_resolution][band];
  const estimatedCostUSD = perSec * durationSec;

  const input = {
    video: flags["dry-run"] ? String(inputVideo) : await toRemote(String(inputVideo)),
    target_resolution,
    target_fps,
    scene,
    processing_type,
  };

  if (flags["dry-run"]) {
    console.log("[upscale] DRY RUN — would POST to Replicate:");
    console.log(JSON.stringify({ endpoint: `models/${model}/predictions`, input, estimatedCostUSD, note: `~$${perSec}/s x ${durationSec}s` }, null, 2));
    return;
  }

  assertWithinBudget(estimatedCostUSD);
  console.log(`[upscale] model=${model} ${target_resolution}@${target_fps}fps tier=${processing_type} -> ${outputPath} (~$${estimatedCostUSD.toFixed(3)} for ${durationSec}s)`);

  const prediction = await runModel(model, input);
  const urls = outputUrls(prediction.output);
  if (!urls.length) throw new Error(`No video URL in output: ${JSON.stringify(prediction.output)}`);

  const bytes = await downloadTo(urls[0], outputPath);
  console.log(`[upscale] wrote ${outputPath} (${(bytes / 1024 / 1024).toFixed(2)} MB)`);

  await logCost({
    tool: "upscale-video",
    model,
    params: { input: String(inputVideo), target_resolution, target_fps, scene, processing_type, durationSec },
    estimatedCostUSD,
    outputPath,
  });
}

main().catch((err) => {
  console.error(`[upscale] FAILED: ${err.message}`);
  process.exit(1);
});
