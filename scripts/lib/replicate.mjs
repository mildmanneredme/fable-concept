// Minimal Replicate HTTP client: create prediction (Prefer: wait + poll fallback),
// upload local files, and download outputs atomically.
import fs from "node:fs/promises";
import path from "node:path";
import { requireEnv } from "./env.mjs";

const API = "https://api.replicate.com/v1";
const TERMINAL = new Set(["succeeded", "failed", "canceled"]);

function auth() {
  return { Authorization: `Bearer ${requireEnv("REPLICATE_API_TOKEN")}` };
}

// Upload a local file to Replicate's file store, returns a served URL.
export async function uploadFile(localPath) {
  const data = await fs.readFile(localPath);
  const form = new FormData();
  form.append("content", new Blob([data]), path.basename(localPath));
  const res = await fetch(`${API}/files`, { method: "POST", headers: auth(), body: form });
  if (!res.ok) throw new Error(`Replicate file upload failed ${res.status}: ${await res.text()}`);
  const json = await res.json();
  const url = json?.urls?.get;
  if (!url) throw new Error(`Replicate file upload returned no URL: ${JSON.stringify(json)}`);
  return url;
}

// If the value is a local path, upload it and return the URL; http(s)/data URIs pass through.
export async function toRemote(pathOrUrl) {
  if (/^(https?:|data:)/i.test(pathOrUrl)) return pathOrUrl;
  return uploadFile(pathOrUrl);
}

// Create a prediction for owner/name and wait for completion.
export async function runModel(modelId, input) {
  const res = await fetch(`${API}/models/${modelId}/predictions`, {
    method: "POST",
    headers: { ...auth(), "Content-Type": "application/json", Prefer: "wait" },
    body: JSON.stringify({ input }),
  });
  if (!res.ok) throw new Error(`Replicate create failed ${res.status}: ${await res.text()}`);

  let prediction = await res.json();
  while (!TERMINAL.has(prediction.status)) {
    await new Promise((r) => setTimeout(r, 2500));
    const poll = await fetch(`${API}/predictions/${prediction.id}`, { headers: auth() });
    if (!poll.ok) throw new Error(`Replicate poll failed ${poll.status}: ${await poll.text()}`);
    prediction = await poll.json();
    process.stdout.write(`  [replicate] status: ${prediction.status}          \r`);
  }
  process.stdout.write("\n");
  if (prediction.status !== "succeeded") {
    throw new Error(`Prediction ${prediction.status}: ${JSON.stringify(prediction.error ?? prediction.logs ?? "")}`);
  }
  return prediction;
}

// Normalize any output shape (string | string[] | {url} | FileOutput) into a list of URLs.
export function outputUrls(output) {
  if (!output) return [];
  const pick = (o) => {
    if (typeof o === "string") return o;
    if (o && typeof o === "object" && typeof o.url === "string") return o.url;
    return null;
  };
  if (Array.isArray(output)) return output.map(pick).filter(Boolean);
  const single = pick(output);
  return single ? [single] : [];
}

// Download a URL to destPath atomically (tmp then rename). Returns byte size.
export async function downloadTo(url, destPath) {
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const tmp = `${destPath}.tmp-${process.pid}`;
  await fs.writeFile(tmp, buf);
  await fs.rename(tmp, destPath);
  return buf.length;
}
