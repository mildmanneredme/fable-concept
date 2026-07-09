// Build video/src/vo-manifest.json by probing the real VO durations with ffprobe.
// Scene timing is DERIVED from measured audio — never hardcoded durations.
// Per-scene `lead`/`tail` (seconds of pad) and `beats` (VO-local seconds, measured
// from ffmpeg silencedetect on the actual takes) are the only authored pacing knobs.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");
const audioDir = path.join(repoRoot, "assets", "audio");
const outFile = path.resolve(__dirname, "..", "src", "vo-manifest.json");

const FPS = 30;
const f = (sec) => Math.round(sec * FPS);

function probe(file) {
  const out = execFileSync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1",
    file,
  ]);
  return parseFloat(out.toString().trim());
}

// Scene pacing config. `lead` = pad before VO within scene; `tail` = pad after VO.
// `overlapIn` = crossfade frames the scene fades in over (0 = hard cut).
// `beats` are VO-local seconds unless suffixed _s (scene-local seconds).
const scenes = [
  {
    id: "s1_coldopen", vo: 1, clip: null, lead: 1.2, tail: 2.4,
    overlapIn: 12, transition: "fade",
    beats: { numberLand: 2.05 }, // "...for forty-two thousand dollars"
  },
  {
    id: "s2_kitchen", vo: 2, clip: "loop-1.mp4", lead: 0.3, tail: 1.0,
    overlapIn: 12, transition: "dissolve",
    beats: {},
  },
  {
    id: "s3_bangkok", vo: 3, clip: "loop-2.mp4", lead: 0.6, tail: 0.9,
    overlapIn: 12, transition: "dissolve",
    beats: { stat1: 1.4, stat2: 4.2 }, // "3M patients/yr" ... "a fifth of the price"
  },
  {
    id: "s4_conflict", vo: 4, clip: "loop-3.mp4", lead: 0.5, tail: 0.9,
    overlapIn: 12, transition: "dissolve",
    // clip runs to scene-local 4.0s = VO-local 3.5s, then HARD CUT to diagram.
    beats: {
      diagramCut: 3.5, nodeHospital: 3.6, nodeAdvisor: 4.4, nodeAdvice: 5.2,
      arrowsThicken: 6.6, stampPct: 8.2, inventoryLabel: 11.7,
    },
  },
  {
    id: "s5_product", vo: 5, clip: null, lead: 0.6, tail: 1.18,
    overlapIn: 0, transition: "cut", // hard cut into native ledger
    beats: {
      cardSlide: 2.6, rowsExtract: 5.2, ringsDraw: 6.5,
      stamp1: 8.55, stamp2: 10.55, stamp3: 12.95,
      deltaStart: 16.4, deltaLand: 17.7, grid: 18.55,
    },
  },
  {
    id: "s6_pledge", vo: 6, clip: "loop-4.mp4", lead: 0.6, tail: 1.12,
    overlapIn: 12, transition: "dissolve",
    beats: { underline: 4.05 }, // "We are paid by you"
  },
  {
    id: "s7_endcard", vo: 7, clip: "clip-f8.mp4", lead: 1.7, tail: 2.0,
    overlapIn: 12, transition: "dissolve",
    beats: { cardIn_s: 1.4, wordmark_s: 1.9 }, // scene-local
  },
];

let cursor = 0;
const built = scenes.map((s, i) => {
  const voFile = `vo-${s.vo}.mp3`;
  const voDurSec = probe(path.join(audioDir, voFile));
  const voDurFrames = f(voDurSec);
  const leadFrames = f(s.lead);
  const tailFrames = f(s.tail);
  const durFrames = leadFrames + voDurFrames + tailFrames;
  const from = i === 0 ? 0 : cursor - s.overlapIn;
  cursor = from + durFrames;
  const voStartAbs = from + leadFrames;

  // Convert beats to frames. `_s` beats are scene-local; others VO-local.
  const beatsFrames = {};
  for (const [k, v] of Object.entries(s.beats)) {
    if (k.endsWith("_s")) beatsFrames[k.replace(/_s$/, "")] = f(v);
    else beatsFrames[k] = leadFrames + f(v); // VO-local -> scene-local
  }

  return {
    id: s.id,
    index: i,
    clip: s.clip,
    transition: s.transition,
    overlapIn: s.overlapIn,
    from,
    durationInFrames: durFrames,
    vo: {
      index: s.vo,
      file: voFile,
      startFrame: voStartAbs, // absolute
      startLocal: leadFrames, // within scene
      durationInFrames: voDurFrames,
      durationSec: Number(voDurSec.toFixed(3)),
    },
    beats: beatsFrames, // scene-local frames
  };
});

const totalFrames = built[built.length - 1].from + built[built.length - 1].durationInFrames;

// QC: report VO gaps
const gaps = [];
for (let i = 1; i < built.length; i++) {
  const prevEnd = built[i - 1].vo.startFrame + built[i - 1].vo.durationInFrames;
  const gap = built[i].vo.startFrame - prevEnd;
  gaps.push({ between: `${built[i - 1].id}->${built[i].id}`, frames: gap, sec: Number((gap / FPS).toFixed(2)) });
}

const manifest = {
  fps: FPS,
  width: 1920,
  height: 1080,
  totalFrames,
  totalSec: Number((totalFrames / FPS).toFixed(2)),
  letterbox: { aspect: 2.35, barColor: "#0F1F33" },
  scenes: built,
  qc: { voGaps: gaps },
  generatedAt: new Date().toISOString(),
};

fs.writeFileSync(outFile, JSON.stringify(manifest, null, 2));
console.log("Wrote", outFile);
console.log("totalFrames", totalFrames, "=", manifest.totalSec, "s");
for (const s of built) {
  console.log(
    `${s.id.padEnd(14)} from ${String(s.from).padStart(4)}  dur ${String(s.durationInFrames).padStart(4)}  vo@${s.vo.startFrame} (${s.vo.durationInFrames}f)`
  );
}
console.log("VO gaps:", gaps.map((g) => `${g.between}=${g.sec}s`).join("  "));
