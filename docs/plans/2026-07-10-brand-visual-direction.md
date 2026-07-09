# Patientside — brand & visual direction

*The binding design system for every pixel of the site and the film. Build agents: follow this
exactly. Deviations need a written reason in your report.*

## The idea in one line

**"The honest ledger"** — the site should feel like a beautifully typeset audit dossier
prepared for you by someone on your side of the table: calm, expensive-feeling institutional
honesty. The visual antithesis of teal-gradient healthcare SaaS and commission-platform
listicle chrome.

## Anti-template declaration (read before building)

The warm-cream + editorial-serif + terracotta look is a known AI-design default. We use it
anyway because the synthesis brief pins it deliberately — but the execution must be earned
through the parts a template can't fake:

1. **The signature element** (auditor's marginalia — below) appears nowhere else on the web.
2. **Color is semantic, never decorative.** Jade and terracotta appear ONLY as meaning
   (verified / flagged). A decorative gradient in either color is a bug.
3. **Structure encodes the dossier metaphor**: sections are labeled as **Exhibits**
   ("EXHIBIT A — THE QUOTE"), because the site literally presents evidence. This is
   structure-as-information, not decoration.
4. No glassmorphism, no floating 3D blobs, no purple gradients, no emoji in UI, no
   generic "AI sparkle" iconography. The Gemini features present as *document intelligence*,
   rendered in ledger form.

## Tokens

### Color — light ("paper")
| Token | Hex | Role |
|---|---|---|
| `--paper` | `#FAF6EF` | page ground — warm ivory |
| `--paper-2` | `#F2EBDF` | panels, cards, table stripes |
| `--paper-3` | `#E7DECF` | hairlines-on-paper, pressed states |
| `--ink` | `#0F1F33` | primary text — ink navy |
| `--ink-soft` | `#4A5A70` | secondary text |
| `--ink-faint` | `#8A94A6` | captions, page furniture |
| `--jade` | `#1E7A5F` | ONLY: verified / included / positive delta |
| `--jade-tint` | `#E3EFE9` | jade row wash |
| `--flag` | `#C24A31` | ONLY: missing / flagged / risk |
| `--flag-tint` | `#F6E7E1` | flag row wash |
| `--amber` | `#B08215` | ONLY: vague / unverified / stale |
| `--amber-tint` | `#F4ECD9` | amber row wash |

### Color — dark ("ink paper")
`--paper #0D1826` · `--paper-2 #122032` · `--paper-3 #1B2C42` · `--ink #EFE9DC` ·
`--ink-soft #B4BDCB` · `--ink-faint #77839a` · `--jade #3FA982` (+tint `#12312A`) ·
`--flag #E2694C` (+tint `#3A1F18`) · `--amber #D9A643` (+tint `#33290F`).
Same semantics, same discipline. Implement with CSS custom properties +
`prefers-color-scheme` + a `data-theme` override toggle.

### Type
| Role | Face | Notes |
|---|---|---|
| Display | **Fraunces** (variable, `opsz` auto, SOFT 0, WONK 0) | headlines, exhibit titles, big numbers. Weights 340–600. Tight leading (0.95–1.05), slight negative tracking on ≥48px. |
| Body & UI | **Public Sans** | the "audit report" sans: precise, governmental, quietly serious. 400/500/600. |
| Ledger & stamps | **IBM Plex Mono** | line items, prices, `NOT SPECIFIED` stamps, freshness badges, eyebrows. Tabular numerals. |

Load via `next/font` (self-hosted, no external requests). Type scale: 12 / 14 / 16 / 18 / 22 /
28 / 36 / 52 / 72 / 96. Eyebrows: Plex Mono 12–13px, uppercase, +8% tracking, `--ink-faint`.

### Space, line, surface
- Page gutter: max-width 1200px content column; generous margins (the dossier has wide paper).
- Hairlines `1px solid --paper-3` (light) — rules everywhere tables/ledgers appear.
- Border-radius: **2px** on cards/inputs (paper, not pills); buttons 2px.
- Shadows: almost none — one soft paper-lift `0 1px 2px rgb(15 31 51 / 0.06), 0 8px 24px rgb(15 31 51 / 0.07)` for raised documents only.
- Paper grain: a subtle SVG-noise overlay (opacity ≤ 0.03) on `--paper` ground. No gradients.

## The signature element — auditor's marginalia

Every Gemini output renders as a **typeset ledger being audited in front of you**:

- Line items appear as ledger rows (Plex Mono figures, right-aligned tabular prices, hairline
  rules) — populated row by row as extraction streams in.
- **Jade check-ring** ✓: a hand-drawn-feel circle animates around verified items
  (SVG stroke-dashoffset draw, 300ms, slight overshoot rotation — imperfect, human).
- **Terracotta stamp**: missing items get a `NOT SPECIFIED` / `MISSING` stamp that lands with
  a 60ms scale-settle (1.06 → 1.0) and 0.5° random rotation — an auditor's rubber stamp,
  not a CSS toast.
- **Amber underline**: vague items get a wavy hand-drawn underline (SVG path draw).
- Marginalia column: short auditor's notes in Plex Mono 12px (`"brand not stated — ask in
  writing"`) connected by thin leader lines.
- The **true-cost delta** is the finale: a Fraunces 72px number that counts up, set on a
  raised paper card, with the sub-line "what the quote shows vs. what you'll actually pay."

Restraint budget: this ledger system is the ONE bold thing. Everything around it is quiet
typography, hairlines, and paper. (Chanel rule: if a section competes with the ledger,
remove its accessory.)

## Photography & motion imagery

Warm, dignified, editorial. Hands, paperwork, dawn light, Bangkok through a hospital window,
the calm of a well-organized desk. NEVER stock-smiling-dentist, never teal scrubs, no
watermark-style AI gloss. All generated stills/videos carry the style suffix (see asset plan)
and **strictly no legible text/numbers/logos in imagery** — all words are set in type, in code.

## Motion rules

- Page-load: one orchestrated hero sequence (headline settles, ledger paper slides up 12px,
  first sample chip pulses once). Everything else reveals on scroll with 150–250ms fades,
  16px translate max.
- The scroll story (Exhibit B) uses the tuned PhaseScrubStory constants from the scroll-story
  skill — do not retune.
- `prefers-reduced-motion`: all marginalia animations render final-state instantly; scroll
  story falls back to stacked posters; no parallax.
- Nothing autoplays sound. Loops are muted, `playsinline`.

## Copy voice

Calm, precise, evidence-first. Plain verbs, sentence case, no exclamation marks, no "AI magic"
language. Numbers are concrete ("7.5–30%", "$450 flat", "90 days"). The product speaks like a
careful professional reading a document with you.

- Buttons say what happens: "Analyze this quote" · "Compare all three" · "See the sample dossier".
- Errors direct, never apologize: "This file isn't readable as a quote. Try a PDF or a photo of the printed page."
- Every AI output footer: "Flagged for your review — not medical or financial advice."
- Sample-data disclosure wherever fictional clinics appear: "Sample data. Fictional clinic for demonstration."

## Per-section art direction (matches website-design doc IA)

| # | Section | Treatment |
|---|---|---|
| A | Hero + live analyzer | Typographic thesis: "Paid by you. Never by clinics." Fraunces 96/72. "you" underlined in jade (hand-drawn draw-on); "clinics" struck through in terracotta (draw-on, 0.4s later). Below: the paper tray drop-zone + three sample-quote chips styled as paper tabs. Ledger animates in place on analyze. Ground: paper + grain, no imagery — the document is the hero. |
| B | The Conflict (scroll story) | 4 cinematic phases (see asset plan): the $40k quote at a kitchen table → Bangkok dawn → the commission-flow web → the patient-side desk. Copy overlays in Fraunces/Public Sans. Full-bleed, ink-navy letterboxed. |
| C | How it works | Three ledger-row steps (not cards): Upload → Honest comparison → Travel with a navigator. Each with a small live UI vignette (real component, not screenshot). |
| D | True-Cost deep-dive | The multi-quote comparison table as the centerpiece — three fictional Bangkok quotes aligned on normalized procedures, red missing cells, delta finale. "What the quote shows vs. what you'll actually pay." |
| E | Verified dossiers | 3 sample dossiers as product spec sheets: verification evidence list ("documents sighted", "warranty in writing, 5yr"), materials documentation (implant system named), dated freshness badge (Plex Mono stamp: "PRICES VERIFIED JUN 2026"). Editorial clinic photography (fictional). |
| F | Savings calculator | A calm two-input instrument (procedure + home country) → honest all-in range including flights, hotel, the visits nobody mentions. Deterministic from benchmark JSON; jade band on a simple scale, not a dashboard. |
| G | Aftercare Bridge | The 90-day recovery timeline as ONE elegant horizontal graphic (the lifecycle-timeline pattern). GP-pack sample letter as a pull-out document. |
| H | Pricing | Flat fees on paper cards, published like a tariff table. The no-commission guarantee set as a signed statement (Fraunces italic, rule above, "— Patientside" sign-off). |
| I | Founder / trust | "The only advisor on your side of the table." Independence pledge. Editorial desk/hands imagery — no fabricated founder portrait. |
| J | FAQ + disclosures | Plain typographic accordion; the careful disclaimers live here in full. |
| K | Footer | Entity line, sample-data disclosure, "Built as a concept demonstration" note. |

## Quality floor (non-negotiable)

Responsive to 360px. Visible keyboard focus (2px `--ink` offset ring). WCAG AA contrast on all
text (check jade/flag/amber on their tints in BOTH themes). Semantic landmarks. All interactive
elements reachable by keyboard, including sample chips and accordion. Horizontal scroll only
inside designated table containers.
