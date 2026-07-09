# Overnight report — Patientside

*For Rob, from Claude. Everything below happened autonomously between ~01:00 and morning,
2026-07-10. Repo: github.com/mildmanneredme/fable-concept*

## What you asked for

The most compelling business idea I could find in a Thailand/SEA market gap, runnable by a
westerner, showcased by a beautiful, **fully functional** website (Gemini for the AI), with
assets from your pinned Replicate models + your ElevenLabs voice, a Remotion marketing video,
planning by Fable, coding by Opus, under $100 of visual asset spend.

## What exists this morning

1. **The business: Patientside** — the flat-fee, patient-side navigator for Thai medical &
   dental travel. *"Paid by you. Never by clinics."* Incumbent facilitators take 7.5–30%
   commissions from the hospitals they recommend; Patientside is paid only by the patient and
   proves value with AI document intelligence. $8.6B market, 3M+ patients/yr, and a
   positioning that commission-funded competitors structurally cannot copy.
   → `docs/plans/2026-07-10-patientside-concept.md`

2. **The website** (`npm run dev -w site` → localhost:3000) — one immersive page, "honest
   ledger" design system (ivory paper / ink navy / semantic jade & terracotta), with four
   genuinely live Gemini features: the True-Cost Quote Analyzer (drop any quote PDF/photo, or
   the three built-in sample quotes — watch line items extract into an audited ledger with
   terracotta NOT SPECIFIED stamps and a true-cost delta), multi-quote comparison with red
   missing cells, a Consultation Copilot, and a Thai→English GP-letter Records Bridge.
   Plus a scroll-driven cinematic story (kitchen → Bangkok dawn → the conflicted lobby → the
   patient-side desk) built from AI-generated loops with scroll-scrubbed morph transitions.

3. **The launch film** — `assets/videos/patientside-launch-film.mp4`, 71s, 1080p30, your
   voice narrating, beats cut to phrase boundaries, the ledger demo and commission-web
   diagram rendered as native motion graphics from the brand tokens.

4. **The paper trail** — every planning doc in `docs/plans/`, verified API/pricing notes in
   `docs/infra-notes.md`, and a complete asset cost ledger in `assets/cost-log.json`.

## The numbers

| Metric | Value |
|---|---|
| Visual asset spend (hard-capped ledger) | **$6.85 of $100** |
| — images (gpt-image-2, 14 generations) | $1.68 |
| — video (seedance-1-pro-fast, 17 clips incl. rejects) | $5.17 |
| — voiceover (ElevenLabs, 8 takes) | $0.00 |
| Research/ideation workflow | 47 agents (6 research lenses, 12 concepts, 3-lens judging) |
| Build agents (Opus) | infra, backend, frontend, integration, film |
| Final review | 5-lens adversarial-verified workflow |
| Acceptance criteria | 10/10 pass, live against real Gemini |

## Decisions you should know about

- **Why Patientside won** (over a visa "TurboTax", an FF&E sourcing studio, tariff-origin
  audits, and 8 others): every rival finalist carried a structural falsehood or an
  existential founder exposure; Patientside's flaws were scope-and-framing fixes, its market
  claims survived judge spot-checks, and its hero demo is the business. Two ideation agents
  invented it independently — the strongest convergence signal in the run.
- **Legal guardrails are baked into the product copy**: aftercare is "information and
  escalation, never diagnosis"; dossiers publish positive verification evidence only
  (Thailand criminal defamation); fictional clinics everywhere, labeled.
- **Anti-hallucination contract**: "not found in document" is a first-class model output;
  severity and all money math live in code, not the model.
- **The pinned video model has no last-frame conditioning**, so the scroll-story morphs use
  a chained technique: each morph's final frame (cleaned of AI text artifacts with
  gpt-image-2 edits) becomes the next phase's anchor. Continuity by construction.
- **Cut list** (taste gate): the film's synthesized ambient bed (read as hum, not score —
  VO-only is more confident) and a fountain-pen macro clip (seedance can't draw a clean
  line; the Remotion-native jade underline does it better).

## Run it

```bash
npm install
npm run dev -w site        # the website (needs GEMINI_API_KEY in .env)
npm run smoke -w site      # live API smoke test
npm run render -w video    # re-render the film
open assets/videos/patientside-launch-film.mp4
```

## If this were day two

1. Watch willingness-to-pay: run the $99 comparison rung as a smoke-test landing page
   against real traffic (the site is 90% of that experiment already).
2. Replace demo benchmark bands with a real 20-clinic verified dataset (the ops treadmill
   is the moat; freshness badges already in the UI).
3. Deploy: the site is a standard Next app — Vercel/Railway ready. I left it local because
   a public URL with a live Gemini key needed your sign-off.
4. E&O insurance quote + entity formation checklist are in the concept brief's legal section.
