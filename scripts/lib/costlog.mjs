// Append-only cost ledger at assets/cost-log.json with a HARD $90 budget guard.
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { REPO_ROOT } from "./env.mjs";

const LOG_PATH = path.join(REPO_ROOT, "assets", "cost-log.json");
export const HARD_BUDGET_USD = 90; // safety margin under the $100 cap

function read() {
  try {
    return JSON.parse(fs.readFileSync(LOG_PATH, "utf8"));
  } catch {
    return [];
  }
}

export function totalSpend() {
  return read().reduce((sum, e) => sum + (Number(e.estimatedCostUSD) || 0), 0);
}

// Call BEFORE spending. Refuses (exit 1) if this call would exceed the hard budget.
export function assertWithinBudget(estimatedCostUSD) {
  const current = totalSpend();
  const projected = current + (Number(estimatedCostUSD) || 0);
  if (projected > HARD_BUDGET_USD) {
    console.error(
      `\n[budget] REFUSING: this call (~$${Number(estimatedCostUSD).toFixed(4)}) would bring the running total to ` +
        `$${projected.toFixed(2)}, over the $${HARD_BUDGET_USD} hard cap. Current spend: $${current.toFixed(2)}.`
    );
    process.exit(1);
  }
  return projected;
}

// Call AFTER a successful generation. Appends the entry and prints the running total.
export async function logCost({ tool, model, params, estimatedCostUSD, outputPath }) {
  assertWithinBudget(estimatedCostUSD); // backstop guard
  const entry = {
    timestamp: new Date().toISOString(),
    tool,
    model,
    params: params ?? {},
    estimatedCostUSD: Number(estimatedCostUSD) || 0,
    outputPath: outputPath ?? null,
  };
  const log = read();
  log.push(entry);
  await fsp.mkdir(path.dirname(LOG_PATH), { recursive: true });
  const tmp = `${LOG_PATH}.tmp-${process.pid}`;
  await fsp.writeFile(tmp, JSON.stringify(log, null, 2));
  await fsp.rename(tmp, LOG_PATH);
  console.log(
    `[cost] +$${entry.estimatedCostUSD.toFixed(4)} (${tool} / ${model}). ` +
      `Running total: $${totalSpend().toFixed(4)} of $${HARD_BUDGET_USD} cap.`
  );
  return entry;
}
