# Patientside — visual asset plan & budget

*Directorial plan for all generated assets. Models are PINNED in `.env` and must be read from
env by every script — `openai/gpt-image-2` (images), `bytedance/seedance-1-pro-fast` (video),
`bytedance/video-upscaler` (upscale). No other Replicate models, ever.*

## Budget

User cap **$100** · ledger hard-stop **$90** (`scripts/lib/costlog.mjs`) · planning ceiling
**$40** · already spent $0.69 (infra smoke tests). Every generation logs to
`assets/cost-log.json` BEFORE download. If planned ceiling is hit, stop and re-plan — do not
drift toward the hard stop.

| Bucket | Est. | Notes |
|---|---|---|
| Scroll story (4 stills, 4 loops, 3 morphs + retries) | ~$5 | 1080p 5s clips = $0.30 each |
| Marketing film (8 stills, 8 clips + retries) | ~$7 | |
| Site editorial stills (~6 + retries) | ~$2 | dossiers, aftercare, founder desk |
| Upscaler passes (selective, scene=aigc, standard, ≤30fps) | ~$1 | only where artifacts visible |
| Contingency | ~$10 | reshoots after review |
| **Planned total** | **~$25** | vs $40 ceiling |

## Global style suffix (every still prompt ends with this)

> "Warm editorial documentary photography, golden-hour window light, ivory paper and ink-navy
> palette with a deep jade accent, medium-format film grain, calm and dignified, wide shot,
> subject centered, cinematic 16:9 composition. Strictly no legible text, numbers, letters,
> or logos anywhere in the image."

All words/numbers are overlaid in code — video models garble text. Images: `quality high`,
`aspect_ratio 16:9`, `output_format png`. Review EVERY still before paying for video.

## Critical model constraint — chained morphs

`seedance-1-pro-fast` supports FIRST-frame conditioning only (`image`) — **no
`last_frame_image`** (that's the non-pinned pro model; we don't use it). Adapt the
scroll-story technique:

1. Generate **still 1** (gpt-image-2), review hard — this sets the whole chain.
2. **Loop N**: `image` = anchor N, 5s @1080p, prompt = energetic *internal* ambient motion
   (light shifting, steam, curtains, traffic shimmer) + "camera locked". Post: ffmpeg
   crossfade-loop (blend last ~0.75s into first) → seamless.
3. **Transition N→N+1**: `image` = anchor N, 5s @1080p, prompt = "The scene transforms
   smoothly and elegantly into <full description of scene N+1>, light flowing and
   reorganizing itself, continuous graceful morph, very slow gentle camera, no cuts."
4. **Extract the transition's final frame → that IS anchor N+1** (ffmpeg last frame, PNG).
   Loop N+1 and transition N+1→N+2 are conditioned on it. Continuity by construction.
5. Review every clip as a filmstrip (`ffmpeg select=eq(n,0)+eq(n,60)+eq(n,119), tile=3x1`)
   before generating anything downstream of it. Verify 1080p with ffprobe (retry paths can
   silently fall back to 720p).
6. Video predictions: create WITHOUT `Prefer: wait`; poll every ~4s.

Risk: chained anchors can drift from the art direction. Mitigation: transition prompts carry
the full palette/style language; if a final frame drifts (wrong palette, mangled subject),
re-roll the transition before building on it.

## Scroll story — "Exhibit B: Who pays your advisor?" (4 phases)

| # | Scene (still prompt core) | Overlaid copy (in code) |
|---|---|---|
| 1 | A single crisp paper document resting on a worn oak kitchen table at dawn, steam rising from a mug beside it, suburban window light, muted blue-grey morning gloom with ivory paper glow | "The quote arrives. $42,000. // For a moment, the kitchen goes quiet." |
| 2 | Bangkok at golden dawn seen across the Chao Phraya river, glass towers and a gleaming modern hospital catching first light, long boats on the water, warm haze | "Thailand does it for a fifth of the price. // But 8,000 miles is a long way to trust." |
| 3 | A glossy marble concierge lobby, a fan of colorful brochures on a reflective black desk, dramatic side-light casting long shadows, seductive but cold, small figures reflected in the marble | "The 'free' advisor who greets you is paid 7.5–30% by the clinic they recommend. // Their advice is inventory." |
| 4 | A calm honest desk by a tall window over Bangkok, an open linen-bound dossier with a jade ribbon bookmark, warm ivory light, a cup of tea, dawn sky turning green-gold | "Patientside works for exactly one party: you. // Paid by you. Never by clinics." + CTA |

Loops: (1) steam drifting, light brightening; (2) boats gliding, water shimmer; (3) shadows
creeping, reflections shifting; (4) curtains breathing, light warming. Camera locked in all.

Processing per scroll-story skill: `extract-story-assets.sh` pattern → `site/public/story/`
(loops mp4 crf22 1920w + posters avif + trans-N desktop/mobile AVIF frames @10fps=50).

## Marketing film shots (film cuts — no morph chaining needed)

Each: still (review) → clip via `image` conditioning, 5s @1080p unless noted. Letterboxed to
2.35:1 in Remotion.

| Shot | Content | Motion prompt core |
|---|---|---|
| F1 | Reuse story still/loop 1 (kitchen quote) | reuse — $0 |
| F2 | A person seen from behind at a rain-flecked window in a modest living room, holding a document, grey morning | subtle breathing, rain streaks, camera locked |
| F3 | Reuse story scene 2 (Bangkok dawn) | reuse loop |
| F4 | A serene modern hospital corridor in warm wood and ivory tones, sunlight pooling on polished floor, a nurse walking away in soft focus | gentle walk-away, dust motes in light |
| F5 | Reuse story scene 3 (brochure lobby) | reuse loop |
| F6 | Macro: a fountain pen drawing a firm line across cream paper, jade ink | pen glides, ink glistens (10s if needed for demo pacing) |
| F7 | Reuse story scene 4 (patient-side desk) | reuse loop |
| F8 | A woman in her 60s laughing freely on a Bangkok rooftop at dusk, city bokeh behind, dignified and joyful, editorial portrait distance | hair moving in breeze, bokeh shimmer, camera locked |

Net new film generation: ~4 stills + 4 clips. The commission-web diagram and the full product
UI demo are **Remotion-native motion graphics** (crisp, on-brand) — never generated video.

## Site editorial stills (gpt-image-2 only, no video)

- 3 clinic dossier images (fictional clinics — interior treatment-room / reception details,
  same style suffix, distinctly different architecture per clinic)
- 1 aftercare image: hands holding a neat translated document folder, soft home light
- 1 founder/trust image: an organized desk with dossier, glasses, tea — no face
- OG image: typographic, built in code from brand tokens (no generation)

## ElevenLabs VO (film)

Voice `ROB_VOICE_ID`, model `eleven_multilingual_v2`, 44.1kHz mp3, logged at $0. Generate
per-paragraph takes (7 segments) so Remotion can time scenes to VO; also one full-read take
as fallback. Script lives in the marketing-video doc.

## Order of operations

1. Scroll-story chain (stills → loops/transitions, reviewed at every link) — longest pole,
   start first.
2. Film-only stills + clips (F2, F4, F6, F8).
3. Site editorial stills.
4. VO segments.
5. Process everything (crossfade loops, AVIF frames, posters, ffprobe verification).
6. Selective upscaler pass ONLY if a hero clip shows artifacts (scene=aigc, 1080p, 24fps,
   standard tier).
