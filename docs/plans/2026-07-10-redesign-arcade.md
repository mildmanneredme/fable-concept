# Patientside redesign — "Arcade" product-SaaS direction

*Binding spec for the full-site restyle, distilled from the 12 reference screenshots in
`assets/site-reference/`. This REPLACES the visual layer of
2026-07-10-brand-visual-direction.md. What stays untouched: all copy meaning, all
functionality, the API layer, the anti-hallucination framing, sample-data disclosures, and
accessibility guarantees. What changes: every visual token and component treatment.*

## The reference language (what the screenshots show)

Clean product SaaS: pure-white content ground; a single grotesque type family (Inter-class)
at confident weights; ONE vivid royal-blue accent used sparingly and meaningfully; rounded
(10–16px) white cards defined by 1px hairline borders, almost no shadows; selectable chips
that take a blue outline when active; numbered-circle steppers with dotted connectors;
stat cards (small gray label, big number, tiny green/red trend pill); solid-blue horizontal
bar charts; borderless tables with hairline row dividers and ✓/✗ glyphs; iOS-style toggles;
soft blue radial-gradient decorative panels with faint concentric arcs; a near-black footer
band with a white wordmark. Airy, businesslike, friendly.

## Tokens (replace the paper/ink sets entirely)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#FFFFFF` | page ground |
| `--bg-subtle` | `#F7F8FA` | section alternation, sidebar-ish panels, input fills |
| `--ink` | `#111318` | headings, primary text |
| `--ink-secondary` | `#5B6472` | body/secondary |
| `--ink-tertiary` | `#9AA1AC` | captions, placeholders |
| `--line` | `#E6E8EC` | ALL hairline borders |
| `--accent` | `#2B4BF2` | THE blue: primary buttons, links, active nav, selected outlines, chart bars, focus rings |
| `--accent-weak` | `#EEF1FE` | selected-item tint, active sidebar pill |
| `--good` | `#188A4C` on `--good-tint #E7F6ED` | specified / included / positive |
| `--warn` | `#A16207` on `--warn-tint #FDF3D6` | vague / unverified |
| `--bad` | `#D93025` on `--bad-tint #FCEAE8` | missing / flagged / negative |
| `--footer` | `#191C20` | footer band, ink-dark surfaces |
| Gradient panel | radial `#DBE7FF → #F5F9FF → white`, faint concentric arc rings at 8% | hero side-visuals, resource-style cards, story frame backdrop |

**Semantic discipline carries over**: `--good/--warn/--bad` appear ONLY as status meaning
(chips, cells, deltas). Blue is never a status; status colors are never decoration.
Light theme ONLY — remove the dark theme and the toggle (the reference has none; the dark
footer band is the only dark surface). Keep `prefers-reduced-motion` support everywhere.

## Type

One family: **Inter** (next/font, `display: swap`), with `font-feature-settings: "tnum"` on
all numeric/table/stat contexts. Delete Fraunces and IBM Plex Mono entirely.
- Display: 600–700, tight (-1~-2%) tracking, sentence case with terminal periods
  ("Paid by you. Never by clinics.") — sizes 56/44/32.
- Section titles: 28/24 at 650. Card titles: 16–18 at 600.
- Body: 15–16 at 400, `--ink-secondary`. UI/labels: 13–14 at 500.
- Eyebrows: 13px, 500, `--ink-tertiary`, sentence case ("For your review") — NO uppercase
  mono eyebrows anymore, NO exhibit labels.

## Shape & surface rules

- Card: white, `1px solid --line`, radius **14px**, no shadow (modals/popovers only:
  radius 16 + soft `0 12px 32px rgb(17 19 24 / 0.10)`).
- Buttons: radius **10px**; primary = solid `--accent` white-text 600; secondary = white,
  1px `--line`, `--ink`; quiet = `--bg-subtle` fill. CTAs may suffix `→`.
- Inputs: `--bg-subtle` fill, radius 10, 1px transparent → `--line` on hover, blue ring on
  focus.
- Chips (sample quotes, FAQ filters, feedback-style tags): white, 1px `--line`, radius 10,
  13–14px 500; selected = blue 1.5px outline + `--accent-weak` fill (exactly the reference's
  role-picker/tag chips).
- Status pill (the new stamp): 12px 600, 4px/8px padding, radius 6, tint bg + strong fg —
  `MISSING` on `--bad-tint`, `Vague` on `--warn-tint`, `✓ Specified` on `--good-tint`.
  Sentence case except MISSING which stays caps for weight.
- Toggles: iOS-style, blue when on. Dividers: hairline only, no double rules.

## Component translations (old → new)

| Old (dossier language) | New (Arcade language) |
|---|---|
| Terracotta rubber stamp animation | Status pill fades/scales in at 120ms, no rotation, no "thud" |
| Jade hand-drawn check-ring | Crisp `✓` glyph in `--good`, 150ms fade-in |
| Amber wavy underline | `Vague` warn pill |
| Marginalia notes + leader lines | Secondary-text line under the row item (like reference tables' helper text), or an ⓘ tooltip |
| Ledger (Plex Mono rows, hairline rules) | Borderless table in a card: gray 13px column headers, hairline row dividers, 15px Inter rows, tabular numerals, status pill column (the pricing-comparison-table pattern) |
| True-cost delta (Fraunces 72px count-up on raised paper) | **Stat card row** (the Insights pattern): cards for "Quoted", "Not priced", "True cost" — small gray label, 32–40px 650 number (count-up kept, 800ms), tiny trend-style pill (`+฿21,000–59,500` on `--bad-tint`). Bench-band comparison as a solid-blue rounded horizontal bar chart with value labels (the Insights bar pattern) |
| Paper-tab sample chips | Reference chips (see above) with a one-line gray descriptor |
| Exhibit eyebrows ("EXHIBIT A — THE QUOTE") | Plain 13px gray eyebrows ("The quote", "Who pays your advisor") — the dossier metaphor is retired |
| Signed-statement guarantee (Fraunces italic) | A bordered card with the pledge set 24px/600, a `✓ No clinic commissions — ever` good-pill row, styled like the reference's checklist blocks |
| Paper grain overlay | none — pure white |
| Dark "ink paper" theme + toggle | removed |

## Per-section direction (IA and copy unchanged)

- **Header**: white, hairline bottom border on scroll. Left: wordmark — a small blue
  rounded-square glyph (a simple document/shield mark, pure CSS/SVG) + "Patientside" 17px
  650 (mixed case now). Right: quiet anchor links (How it works · Pricing · FAQ) + primary
  blue "Analyze a quote". No theme toggle.
- **A Hero + analyzer**: centered, white ground. H1 56px: "Paid by you. Never by clinics."
  — "you" in `--accent` (color emphasis replaces the hand-drawn underline; no strike-through
  on "clinics"). Sub 17px secondary. Below: the analyzer as a **framed card** (the reference's
  demo-viewer move): radius 16, hairline, white; drop-zone = `--bg-subtle` dashed-border
  inner zone with an upload glyph; the three sample chips beneath with descriptors. Right
  or behind: one soft gradient panel with concentric arcs (pure CSS) as the only decoration.
  Ledger builds inside the card per the new table language; staged reveal kept but tightened
  (rows 60ms stagger, pills 120ms).
- **B Conflict story**: keep the scrub mechanics and assets, reframe the stage: the video
  no longer bleeds full-viewport — it sits in a large rounded-16 hairline card (~86vw × ~78vh,
  centered) on white, like the reference's framed demo viewers, with the phase copy ABOVE the
  frame in dark text (18px secondary, 28px 650 heads) and a **numbered-circle stepper with
  dotted connectors** (the onboarding-nav pattern) showing phase 1→4 progress. Copy scrim
  gone (text is on white now, not over video). CTA on phase 4 = primary blue button. Poster
  fallback (reduced motion) = 4 stacked framed cards.
- **C How it works**: three steps as the reference's **onboarding stepper made vertical**:
  numbered blue circles, dotted connectors, each step a card with its live UI vignette.
- **D True-Cost deep-dive**: comparison table per the new table language in one card; red
  cells = `--bad-tint` fill with `--bad` "not in quote"; the "audited" panel becomes stat
  cards + one blue bar chart (benchmark band). Copilot panel = card with blue quiet header
  and chip-tagged questions ("Get it in writing" chip in `--accent-weak`).
- **E Dossiers**: three cards in the library-grid style: image (rounded-top, hairline
  separated), 16px 600 title, gray meta line, then verification rows as ✓/✗ hairline table
  (reference's plan-comparison glyph pattern); freshness badge = quiet gray pill with clock
  glyph ("Prices verified Jun 2026"); `notVerified` rows keep honest ✗ in `--ink-tertiary`.
- **F Savings calculator**: one card: two `--bg-subtle` selects, result as a stat card pair
  + a single blue horizontal bar with the range label (Insights pattern). "Indicative FX"
  as a gray caption.
- **G Aftercare + Records**: 90-day timeline as a horizontal stepper (numbered circles +
  dotted line, blue fill up to "today"); Records Bridge = two side-by-side framed cards
  (Thai doc | English letter), letter still types in; "Translate this record" = primary blue.
- **H Pricing**: THE reference pricing pattern, faithfully: 4 hairline cards in a row
  (Free / $99 Comparison / $450 Dental Navigation / $1,200 Major Procedure) + the $250
  Aftercare add-on as a slim full-width card below. Gray "For you"-style eyebrows, huge
  38px prices, ✓ checklists, full-width CTA per card ("demo mode" note as gray caption),
  recommended card ($450) gets the blue border + tiny blue "Most chosen" pill. The pledge
  card sits directly under.
- **I Founder/trust**: split card — text left, gradient-panel visual right (concentric arcs
  + the wordmark glyph large), pledge rows as ✓ list.
- **J FAQ**: plain accordion, hairline dividers, chevron rotate, no cards.
- **K Footer**: the reference's near-black band: white wordmark left, quiet gray links,
  all disclosures (sample-data, AI-imagery, not-advice, entity) as 13px `#9AA1AC` lines.
- **OG image**: regenerate typographic OG on white with blue accent + wordmark glyph.

## Motion

Calmer than the dossier: 120–200ms fades/8px translates, 60ms stagger in tables, count-ups
kept (800ms, ease-out). No rotation randomness, no hand-drawn draws, no overshoot. The
scroll-story scrub timing constants stay EXACTLY as tuned (only the frame/chrome around the
canvas changes — do not touch PhaseScrubStory timing/stepper logic; visual wrapper only).

## Quality floor (unchanged, verify again after restyle)

360px responsive; visible focus (blue 2px ring, offset 2); WCAG AA for all text including
status pills on tints; keyboard everything; zero horizontal overflow; CLS 0; sample-data
disclosures preserved verbatim; "not medical or financial advice" footers preserved.

## Out of scope

The Remotion film keeps the original "honest ledger" brand (it's a rendered artifact; a
restyle is a separate decision). The scroll-story video assets are reused as-is. No copy
rewrites except where a label names a retired metaphor ("Exhibit A" → plain eyebrow).
