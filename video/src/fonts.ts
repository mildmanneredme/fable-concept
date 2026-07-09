// Font loading with ZERO network/asset-server dependency: the TTFs are inlined as
// base64 (fonts-data.ts) and handed to FontFace as raw binary, so a render can never
// stall on a font fetch (the failure mode that timed out delayRender under load).
import { delayRender, continueRender } from "remotion";
import { FACE_DATA } from "./fonts-data";

function b64ToArrayBuffer(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  const handle = delayRender("Loading Patientside fonts", { timeoutInMilliseconds: 120000 });
  Promise.all(
    FACE_DATA.map(async (fa) => {
      const face = new FontFace(fa.family, b64ToArrayBuffer(fa.b64), {
        weight: fa.weight,
        style: fa.style,
      });
      await face.load();
      (document.fonts as FontFaceSet).add(face);
    })
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error("Font load issue:", err);
      continueRender(handle);
    });
}

export {};
