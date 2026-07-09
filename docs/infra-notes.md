# Infra notes — source of truth for later agents

Verified 2026-07-10. All credentials live in the root `.env` (git-ignored). Scripts load it
via `scripts/lib/env.mjs` (dotenv). The site loads it via `site/.env.local` → symlink → `../.env`.

Model ids are **pinned in `.env`** (`IMAGE_MODEL`, `CHEAP_VIDEO_MODEL`, `VIDEO_UPSCALER`) and
scripts read them from `process.env` — never hardcode model names.

---

## Auth patterns (what actually works)

| Service | Working auth | Notes |
|---|---|---|
| Replicate | `Authorization: Bearer $REPLICATE_API_TOKEN` | `/v1/account` → 200. Standard. |
| ElevenLabs | `xi-api-key: $ELEVENLABS_API_KEY` | Key is **scoped/restricted** — see quota section. |
| Gemini | `?key=$GEMINI_API_KEY` **or** header `x-goog-api-key: $GEMINI_API_KEY` | Key starts with `AQ.` (new unified auth). **`Authorization: Bearer` does NOT work (401).** |

Working Gemini curl (either form):

```bash
# query param
curl "https://generativelanguage.googleapis.com/v1beta/models?key=$GEMINI_API_KEY"
# or header
curl -H "x-goog-api-key: $GEMINI_API_KEY" "https://generativelanguage.googleapis.com/v1beta/models"
```

The `@google/genai` SDK (v2.10.0, installed in `site/`) accepts the `AQ.` key directly:
`new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })`.

---

## Gemini — available models (50 total) and best picks

Verified reachable with the key. Recommended defaults use **rolling `-latest` aliases** for
resilience; concrete newest ids are noted for when you want to pin exactly.

| Use case | Recommended (alias) | Newest concrete id available | Also available |
|---|---|---|---|
| (a) Fast chat / structured JSON | `gemini-flash-latest` | `gemini-3.5-flash` | `gemini-2.5-flash`, `gemini-3.1-flash-lite` (cheapest) |
| (b) Highest-quality reasoning | `gemini-pro-latest` | `gemini-3.1-pro-preview` | `gemini-3-pro-preview`, `gemini-2.5-pro` |
| (c) Image generation/editing | `gemini-3-pro-image` (GA) | `gemini-3.1-flash-image` | `imagen-4.0-generate-001` / `-ultra` / `-fast` (use `:predict`) |
| (c) Embeddings | `gemini-embedding-001` (GA) | `gemini-embedding-2` | dim configurable; `embedContent` method |

Other notable: `gemini-2.5-flash-native-audio-latest` (live audio, `bidiGenerateContent`),
`gemini-3.1-flash-tts-preview` / `gemini-2.5-pro-preview-tts` (Gemini TTS),
`gemini-2.5-computer-use-preview-10-2025`, `aqa` (grounded answers).

Context windows: flash/pro families = 1,048,576 input / 65,536 output tokens.

`site/src/lib/gemini.ts` exports `getGeminiClient()`, `generateJSON(prompt, schema, model?)`,
`streamText(prompt, model?)`, and the `GEMINI_MODELS` map above. `GET /api/health` returns
`{ ok, hasGeminiKey, models }` to confirm the server sees the key (never exposes the value).

---

## Replicate — pinned models: input schema (key params) + pricing

Pricing is **not** in the API `pricing` field for these (returns null); numbers below were scraped
from each model page's embedded `billingConfig`. Replicate billing is usage-based per output.

### IMAGE_MODEL = `openai/gpt-image-2`
Required: `prompt`. Key inputs:
- `quality`: `low` | `medium` | `high` | `auto` (default `auto`)
- `aspect_ratio`: `1:1`,`3:2`,`2:3`,`4:3`,`3:4`,`16:9`,`9:16`,`auto`, plus explicit pixel sizes (default `1:1`)
- `output_format`: `png` | `jpeg` | `webp` (default `webp`)
- `number_of_images`: 1–10 (default 1); `output_compression` 0–100; `input_images[]` for edits; `background`, `moderation`

**Pricing — per output image (by `quality`):** low **$0.012** · medium **$0.047** · high/auto **$0.128**

### CHEAP_VIDEO_MODEL = `bytedance/seedance-1-pro-fast`
Required: `prompt`. Key inputs:
- `duration`: seconds, integer (default 5) — practical values 5 or 10
- `resolution`: `480p` | `720p` | `1080p` (default `1080p`)
- `aspect_ratio`: `16:9`,`4:3`,`1:1`,`3:4`,`9:16`,`21:9`,`9:21` (default `16:9`; **ignored when `image` is set**)
- `image`: input image for **image-to-video / first-frame conditioning** (URL or uploaded file)
- `fps`: fixed 24 · `seed` · `camera_fixed`

**Pricing — per second of output video (by resolution):** 480p **$0.015/s** · 720p **$0.025/s** · 1080p **$0.06/s**
(e.g. 5s@480p = $0.075; 5s@1080p = $0.30; 10s@1080p = $0.60)

### VIDEO_UPSCALER = `bytedance/video-upscaler`
Required: `video` (URL or uploaded file). Key inputs:
- `target_resolution`: `240p`…`720p`|`1080p`|`2k`|`4k` (default `4k`)
- `target_fps`: 24 | 30 | 60 | 120 (default 60); interpolates if > source
- `processing_type` (tier): `standard` | `pro` (default `standard`; `pro` = 10× price)
- `scene`: `aigc` (recommended for Seedance output) | `short_series` | `ugc` | `old_film` | `common`

**Pricing — standard tier, per second of output video** (fps band ≤30 / >30):
| resolution | ≤30 fps | >30 fps |
|---|---|---|
| 720p | $0.003443 | $0.006887 |
| 1080p | $0.006887 | $0.013773 |
| 2k | $0.013773 | $0.027548 |
| 4k | $0.027548 | $0.055097 |

`pro` tier = 10× the above. **Default (4k @ 60fps, standard) = $0.055097/s** (10s ≈ $0.55).

---

## ElevenLabs — key is SCOPED / restricted

The `ELEVENLABS_API_KEY` is a **restricted key with only text-to-speech permission**. It returns
`401 missing_permissions` on:
- `GET /v1/models` (missing `models_read`)
- `GET /v2/voices` and `/v1/voices` (missing `voices_read`)
- `GET /v1/user/subscription` (missing `user_read`)

**Consequence:** remaining character quota **cannot be queried** with this key, and voices cannot be
listed. If you need those, ask the user for a key with `user_read` / `voices_read` scopes.

**TTS works** (verified by smoke test). Confirmed via a successful synthesis:
- `ROB_VOICE_ID` (`Vep2NNp1Jn5laKvAJJc7`) is a **valid voice** (TTS succeeded with it as default).
- Model `eleven_multilingual_v2` works. (Could not enumerate models to compare; this is the safe default.)
- Endpoint: `POST /v1/text-to-speech/{voice_id}?output_format=mp3_44100_128`, header `xi-api-key`,
  body `{ text, model_id }`. Output = 44.1kHz / 128kbps mono mp3.

`scripts/generate-voiceover.mjs` logs ElevenLabs at $0 (negligible / free-tier char usage).

---

## Cost ledger & budget guard

- Every generation appends to `assets/cost-log.json`: `{ timestamp, tool, model, params, estimatedCostUSD, outputPath }`.
- `scripts/lib/costlog.mjs` exports `totalSpend()`, `assertWithinBudget(cost)` (pre-call), `logCost(...)` (post-call).
- **HARD BUDGET $90** (margin under the $100 cap): any call that would push the running total over $90
  is refused with exit code 1.
