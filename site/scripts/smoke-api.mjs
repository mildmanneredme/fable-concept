#!/usr/bin/env node
/**
 * Live smoke test for the Patientside feature APIs.
 *
 * Spawns `next dev` on a spare port, waits for /api/health, then hits every
 * endpoint with real sample inputs (these are REAL Gemini calls using the key
 * from .env). Asserts response shapes + the key product findings, and — on
 * success — records one fixture per endpoint into src/data/fixtures/ for the
 * frontend agent to develop against.
 *
 * Run:  node scripts/smoke-api.mjs        (from site/)
 *       node scripts/smoke-api.mjs --no-server   (reuse a dev server on PORT)
 */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { mkdir, writeFile } from "node:fs/promises";
import { readFile } from "node:fs/promises";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(__dirname, "..");
const FIXTURES = path.join(SITE, "src/data/fixtures");
const PORT = Number(process.env.SMOKE_PORT ?? 3178);
const BASE = `http://127.0.0.1:${PORT}`;
const USE_SERVER = !process.argv.includes("--no-server");

let failures = 0;
const results = [];
function check(name, cond, detail = "") {
  const ok = Boolean(cond);
  if (!ok) failures++;
  results.push({ name, ok, detail });
  console.log(`${ok ? "  ✓" : "  ✗ FAIL"}  ${name}${detail ? `  — ${detail}` : ""}`);
  return ok;
}

async function jfetch(pathname, init) {
  const res = await fetch(BASE + pathname, init);
  const ct = res.headers.get("content-type") || "";
  const body = ct.includes("application/json") ? await res.json() : await res.text();
  return { res, body };
}

async function waitForServer(timeoutMs = 90000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(BASE + "/api/health");
      if (r.ok) {
        const j = await r.json();
        if (j.hasGeminiKey) return true;
        throw new Error("server up but GEMINI_API_KEY not visible to the server");
      }
    } catch {
      /* not ready */
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

const highMissing = (a, itemIncludes) =>
  a.checklist.find(
    (c) => c.severity === "high" && c.status === "missing" && c.item.toLowerCase().includes(itemIncludes),
  );

async function analyze(sampleId) {
  const { res, body } = await jfetch("/api/analyze", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sampleId }),
  });
  if (res.status !== 200) throw new Error(`analyze ${sampleId} -> ${res.status}: ${JSON.stringify(body).slice(0, 300)}`);
  return body;
}

function shapeOfAnalysis(a) {
  return (
    a &&
    typeof a.sourceLabel === "string" &&
    a.currency === "THB" &&
    Array.isArray(a.lineItems) &&
    Array.isArray(a.checklist) &&
    a.checklist.length === 10 &&
    a.trueCost &&
    typeof a.trueCost.quotedTHB === "number" &&
    a.trueCost.estimatedMissingTHB &&
    typeof a.trueCost.estimatedMissingTHB.lowTHB === "number" &&
    Array.isArray(a.trueCost.estimatedMissingTHB.assumptions) &&
    typeof a.confidenceNote === "string"
  );
}

async function main() {
  await mkdir(FIXTURES, { recursive: true });

  let child = null;
  if (USE_SERVER) {
    console.log(`\nStarting next dev on :${PORT} ...`);
    child = spawn("npx", ["next", "dev", "-p", String(PORT)], {
      cwd: SITE,
      stdio: ["ignore", "pipe", "pipe"],
      env: process.env,
    });
    child.stdout.on("data", (d) => {
      const s = d.toString();
      if (/error|Error/.test(s)) process.stdout.write(`  [next] ${s}`);
    });
    child.stderr.on("data", (d) => process.stdout.write(`  [next:err] ${d}`));
  }

  try {
    const up = await waitForServer();
    if (!up) throw new Error("dev server did not become ready in time");
    console.log("Server ready.\n");

    // ---- GET /api/benchmarks -------------------------------------------------
    console.log("GET /api/benchmarks");
    {
      const { res, body } = await jfetch("/api/benchmarks?procedure=implant_crown&country=US");
      check("benchmarks 200", res.status === 200);
      check("benchmarks has procedures", body && body.procedures && body.procedures.implant_crown);
      check("benchmarks freshness label", body?.freshness?.verifiedLabel?.includes("demo data"));
      check("benchmarks estimate present", body?.estimate && typeof body.estimate.savings.low === "number",
        body?.estimate ? `US implant savings ≈ $${body.estimate.savings.low}-${body.estimate.savings.high}` : "");
    }

    // ---- POST /api/analyze (s1, s2, s3) -------------------------------------
    console.log("\nPOST /api/analyze  (sample chips → live Gemini)");
    const a1 = await analyze("s1");
    const a2 = await analyze("s2");
    const a3 = await analyze("s3");

    check("s1 shape valid", shapeOfAnalysis(a1));
    check("s2 shape valid", shapeOfAnalysis(a2));
    check("s3 shape valid", shapeOfAnalysis(a3));
    check("s1 isSample flag", a1.isSample === true);

    // s2 is the cheap-looking dangerous quote.
    const s2brand = highMissing(a2, "implant system");
    const s2graft = highMissing(a2, "bone graft");
    const s2meds = highMissing(a2, "medications");
    const s2MissingHigh = a2.checklist.filter((c) => c.severity === "high" && c.status === "missing");
    check("s2 ≥3 high-severity 'missing' findings", s2MissingHigh.length >= 3, `${s2MissingHigh.length} found`);
    check("s2 missing implant brand", Boolean(s2brand), s2brand?.note);
    check("s2 missing bone graft", Boolean(s2graft), s2graft?.note);
    check("s2 missing medications", Boolean(s2meds), s2meds?.note);
    check(
      "s2 trueCost lowTHB > 20000",
      a2.trueCost.estimatedMissingTHB.lowTHB > 20000,
      `฿${a2.trueCost.estimatedMissingTHB.lowTHB}–฿${a2.trueCost.estimatedMissingTHB.highTHB}`,
    );
    check("s2 quoted < s1 quoted (looks cheaper)", (a2.quotedTotalTHB ?? 0) < (a1.quotedTotalTHB ?? 0),
      `s2 ฿${a2.quotedTotalTHB} vs s1 ฿${a1.quotedTotalTHB}`);
    // s1 is honest: brand named, graft + meds present -> those items specified.
    check("s1 implant brand specified", a1.checklist.some((c) => c.item.toLowerCase().includes("implant system") && c.status === "specified"));

    // ---- Upload path (photo of printed s2) ----------------------------------
    console.log("\nPOST /api/analyze  (upload path — photo of printed quote)");
    {
      const photo = await readFile(path.join(SITE, "public/samples/quote-s2-photo.jpg"));
      const fd = new FormData();
      fd.append("file", new Blob([photo], { type: "image/jpeg" }), "quote-s2-photo.jpg");
      const res = await fetch(BASE + "/api/analyze", { method: "POST", body: fd });
      const body = await res.json();
      check("upload photo 200", res.status === 200, `status ${res.status}`);
      check("upload photo extracts line items", res.status === 200 && Array.isArray(body.lineItems) && body.lineItems.length >= 1);
    }

    // ---- POST /api/compare ---------------------------------------------------
    console.log("\nPOST /api/compare  (s1 + s2 + s3)");
    const { res: cRes, body: comparison } = await jfetch("/api/compare", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ analyses: [a1, a2, a3] }),
    });
    check("compare 200", cRes.status === 200);
    check("compare has 3 quotes", comparison.quotes?.length === 3);
    check("compare has rows", Array.isArray(comparison.rows) && comparison.rows.length >= 4);
    const redCells = (comparison.rows || []).flatMap((r) => r.perQuote.filter((c) => c.status === "missing"));
    check("compare has red (missing) cells", redCells.length >= 1, `${redCells.length} missing cells`);
    check("compare verdictNote present", typeof comparison.verdictNote === "string" && comparison.verdictNote.length > 20);

    // ---- POST /api/copilot ---------------------------------------------------
    console.log("\nPOST /api/copilot  (on s2 — the gappy quote, gemini-pro)");
    const { res: coRes, body: brief } = await jfetch("/api/copilot", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ analysis: a2 }),
    });
    check("copilot 200", coRes.status === 200);
    check("copilot 6-10 questions", brief.questions?.length >= 6 && brief.questions?.length <= 10, `${brief.questions?.length}`);
    check("copilot has explainers", Array.isArray(brief.explainers) && brief.explainers.length >= 1);
    const briefText = JSON.stringify(brief.questions || []).toLowerCase();
    const gapTopics = ["brand", "graft", "medic", "antibiot", "amoxicillin", "warranty", "imaging", "cbct", "x-ray", "follow-up", "follow up"];
    const hit = gapTopics.filter((t) => briefText.includes(t));
    check("copilot references ≥2 specific gaps", hit.length >= 2, `topics: ${hit.join(", ")}`);

    // ---- POST /api/records (streaming) --------------------------------------
    console.log("\nPOST /api/records  (Thai discharge → English letter, streaming, gemini-pro)");
    const recRes = await fetch(BASE + "/api/records", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sampleId: "thai-discharge-1" }),
    });
    check("records 200", recRes.status === 200);
    const letter = await recRes.text();
    check("records header block present", letter.includes("Patientside Records Bridge"));
    check("records mentions amoxicillin", /amoxicillin/i.test(letter), letter.match(/amoxicillin[^\n.]{0,40}/i)?.[0]?.trim());
    const thaiChars = (letter.match(/[฀-๿]/g) || []).length;
    check(
      "records is English (not Thai)",
      thaiChars < 5 && /\b(the|and|patient|follow)\b/i.test(letter),
      `${thaiChars} Thai chars`,
    );
    check("records has substance (>400 chars)", letter.length > 400, `${letter.length} chars`);

    // ---- Write fixtures ------------------------------------------------------
    if (failures === 0) {
      console.log("\nWriting fixtures ...");
      await writeFile(path.join(FIXTURES, "analyze-s1.json"), JSON.stringify(a1, null, 2));
      await writeFile(path.join(FIXTURES, "analyze-s2.json"), JSON.stringify(a2, null, 2));
      await writeFile(path.join(FIXTURES, "analyze-s3.json"), JSON.stringify(a3, null, 2));
      await writeFile(path.join(FIXTURES, "compare.json"), JSON.stringify(comparison, null, 2));
      await writeFile(path.join(FIXTURES, "copilot.json"), JSON.stringify(brief, null, 2));
      await writeFile(path.join(FIXTURES, "records.txt"), letter);
      console.log("Fixtures written to src/data/fixtures/.");
    } else {
      console.log("\nSkipping fixture write due to failures.");
    }

    // ---- Findings summary ----------------------------------------------------
    console.log("\n── Actual Gemini findings (s2) ─────────────────────────────");
    console.log(`  source: ${a2.sourceLabel} · quoted ฿${a2.quotedTotalTHB}`);
    console.log(`  true-cost missing: ฿${a2.trueCost.estimatedMissingTHB.lowTHB}–฿${a2.trueCost.estimatedMissingTHB.highTHB}`);
    for (const c of a2.checklist) console.log(`    [${c.severity[0].toUpperCase()}] ${c.status.padEnd(9)} ${c.item}`);
  } catch (err) {
    console.error("\nSMOKE ERROR:", err.message);
    failures++;
  } finally {
    if (child) child.kill("SIGTERM");
  }

  console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main();
