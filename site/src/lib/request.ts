import { promises as fs } from "fs";
import path from "path";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB
export const ACCEPTED_MIME = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
];

export interface UploadedFile {
  bytes: Uint8Array;
  mimeType: string;
  name: string;
}

export interface ParsedBody {
  file?: UploadedFile;
  json: Record<string, unknown>;
}

/** Parse a request body that may be multipart (file upload) or JSON. */
export async function readBody(req: Request): Promise<ParsedBody> {
  const ct = req.headers.get("content-type") ?? "";
  if (ct.includes("multipart/form-data")) {
    const form = await req.formData();
    const f = form.get("file");
    if (f && typeof f !== "string") {
      const file = f as File;
      const ab = await file.arrayBuffer();
      return {
        file: {
          bytes: new Uint8Array(ab),
          mimeType: file.type || "application/octet-stream",
          name: file.name || "upload",
        },
        json: {},
      };
    }
    const sampleId = form.get("sampleId");
    return { json: sampleId ? { sampleId: String(sampleId) } : {} };
  }
  const json = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  return { json };
}

/** Load a bundled sample document from public/samples as a file part input. */
export async function loadSampleFile(fileName: string): Promise<UploadedFile> {
  const full = path.join(process.cwd(), "public", "samples", fileName);
  const buf = await fs.readFile(full);
  return { bytes: new Uint8Array(buf), mimeType: "application/pdf", name: fileName };
}
