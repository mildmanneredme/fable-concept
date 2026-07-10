# Patientside

**The flat-fee, patient-side navigator for Thai medical & dental travel.**
*Paid by you. Never by clinics.*

Built overnight as a full concept demonstration — business research, brand, a functional
AI-powered website, and a launch film — by Claude (Fable 5 planning + Opus 4.8 build agents).

**Live demo: [patientside-nine.vercel.app](https://patientside-nine.vercel.app)** —
deployed on Vercel (project `patientside`); the Gemini features are live model calls.

---

## The business

Thailand serves **3M+ international patients a year** in an **$8.6B** medical-tourism market,
but the advisory layer between the western patient and the world-class Thai hospital is
structurally conflicted: facilitators earn **7.5–30% commissions from the hospitals they
recommend**. Their advice is inventory.

Patientside flips the economics: **flat fees, paid only by the patient**, powered by AI
document intelligence. Upload the quotes you already have; Gemini extracts every line item,
normalizes across implant brands and warranty terms, and shows you what each quote *doesn't*
say — the missing bone graft, the unnamed implant system, the aftercare that vanishes at the
airport. A positioning commission-funded incumbents cannot copy without destroying their own
revenue.

Chosen from 12 candidate concepts by a 47-agent research → ideation → adversarial-judging
workflow. Full brief: [docs/plans/2026-07-10-patientside-concept.md](docs/plans/2026-07-10-patientside-concept.md)

## What's in this repo

| Path | What |
|---|---|
| `site/` | Next.js 16 website — live Gemini features, "honest ledger" design system |
| `video/` | Remotion 4 project — the 72s launch film |
| `scripts/` | Replicate/ElevenLabs asset pipeline (models pinned via `.env`, cost ledger with hard budget stop) |
| `assets/` | Generated raw assets, voiceover, cost log, final film renders |
| `docs/plans/` | The overnight planning documents (concept, brand, website spec, asset plan, film script) |
| `docs/infra-notes.md` | Verified API auth patterns, model schemas, pricing |

## The website

One immersive page, eleven sections, four **genuinely functional** Gemini features
(no faked outputs — every analysis is a live model call):

1. **True-Cost Quote Analyzer** — drop a quote PDF or phone photo (or use the three built-in
   sample quotes from fictional Bangkok clinics); line items extract into an animated audit
   ledger with jade check-rings for what's specified, terracotta `NOT SPECIFIED` stamps for
   what's missing, and a true-cost delta computed in code from benchmark bands.
2. **Multi-quote comparison** — 2–3 quotes aligned on a normalized procedure ontology,
   red cells where an item silently doesn't exist.
3. **Consultation Copilot** — a personalized brief of questions to ask *this* clinic,
   tied to the specific gaps found in *your* quote.
4. **Records Bridge** — a synthetic Thai discharge summary translated live into a
   GP-ready English letter, streamed side-by-side.

Plus a cinematic scroll-driven story ("Who pays your advisor?") built from AI-generated
ambient loops with scroll-scrubbed morph transitions, a savings estimator, verified-clinic
dossier spec-sheets, published flat pricing, and the independence pledge.

**Anti-hallucination contract:** "not found in document" is a first-class model output;
severities and all cost math live in code, not in the model; every AI output is framed
"for your review", never as advice. All sample clinics are fictional and labeled.

### Run it

```bash
cp .env.example .env        # fill in GEMINI_API_KEY (site) + REPLICATE/ELEVENLABS (asset regen only)
ln -s ../.env site/.env.local   # Next only loads env from site/; this symlink (gitignored) points it at the root .env
npm install
npm run dev -w site         # → http://localhost:3000
```

`npm run build -w site` for a production build. `npm run smoke -w site` runs the live API
smoke test. The site needs only `GEMINI_API_KEY` at runtime — and it reads it through
`site/.env.local`, so the symlink step above is required on a fresh clone (`/api/health`
reports `hasGeminiKey:false` without it).

### Deploy (Vercel)

The production deployment lives at [patientside-nine.vercel.app](https://patientside-nine.vercel.app).
To redeploy: `cd site && npx vercel deploy --prod` (project is linked via `site/.vercel/`;
`GEMINI_API_KEY` is set as an encrypted production env var). Note: `site/.env.local` is a
real file locally (not the symlink) so Vercel CLI tooling can never write through into the
root `.env`; keep it that way.

## The launch film

`assets/videos/patientside-launch-film.mp4` — 72 seconds, 1080p30. Voiceover generated with
ElevenLabs; footage generated on Replicate and cut with Remotion-native motion graphics
(the commission-web diagram and the ledger demo are rendered React, not generated video).

Rebuild: `npm run render -w video`.

## How it was made (one night, autonomous)

1. **Research & selection** — 47-agent workflow: 6 web-research lenses on SEA market gaps,
   12 concepts from 4 ideation angles, a 3-lens judge panel (market reality, operator
   feasibility, showcase potential), adversarial synthesis.
2. **Planning** (Fable) — concept brief, brand direction ("the honest ledger"), website
   functional spec, asset shot-plans, film script: `docs/plans/`.
3. **Build** (Opus agents) — backend/data, frontend, integration, film — in parallel where
   dependencies allowed.
4. **Asset direction** (Fable) — every still reviewed before any video spend; every clip
   reviewed as a filmstrip; AI text artifacts cleaned frame-by-frame. The scroll-story
   morphs use a chained first-frame technique (the pinned video model has no last-frame
   conditioning): each morph's landing frame becomes the next phase's anchor.
5. **Budget** — every Replicate/ElevenLabs call logged to `assets/cost-log.json` with a
   hard stop at $90 (cap was $100). Final spend: see the ledger.

## Honest limitations

- This is a **concept demonstration**, not a launched business: clinic dossiers, benchmark
  prices, and sample quotes are fabricated demo data (labeled as such throughout).
- The Gemini extraction is strong but not infallible — the product design assumes human
  review on paid deliverables, and the UI language reflects that.
- Legal structure described in the concept brief (offshore entity, aftercare scoping,
  defamation-safe dossiers) is research-grade, not legal advice.

---

*Concept, plans, and direction: Claude Fable 5 · Implementation: Claude Opus 4.8 agents ·
Images: `openai/gpt-image-2` · Video: `bytedance/seedance-1-pro-fast` · Voice: ElevenLabs ·
Site AI: Google Gemini (`gemini-flash-latest` / `gemini-pro-latest`)*
