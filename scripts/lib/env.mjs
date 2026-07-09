// Loads the ROOT .env for every script, regardless of cwd.
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, "..", "..");

dotenv.config({ path: path.join(REPO_ROOT, ".env") });

export function requireEnv(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`[env] Missing required env var: ${name} (expected in ${REPO_ROOT}/.env)`);
    process.exit(1);
  }
  return v;
}
