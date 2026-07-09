# Patientside — site

The Patientside concept website: one immersive Next.js page with four live Google Gemini
features (True-Cost Quote Analyzer, multi-quote comparison, Consultation Copilot, Thai→English
Records Bridge) plus a scroll-driven cinematic story. See the root [`../README.md`](../README.md)
and the specs in [`../docs/plans/`](../docs/plans/) for the full concept.

**Environment:** needs `GEMINI_API_KEY`. Next.js only loads env from this `site/` directory, so
`site/.env.local` is a symlink to the root `.env`: `ln -s ../.env site/.env.local` (gitignored).

**Commands** (run from the repo root):

- `npm run dev -w site` — dev server on http://localhost:3000
- `npm run build -w site` — production build
- `npm run smoke -w site` — live API smoke test (real Gemini calls; re-records `src/data/fixtures/*`)
- `npm run samples:generate -w site` — regenerate the sample quote/discharge PDFs in `public/samples`
