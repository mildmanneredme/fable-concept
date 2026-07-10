# Patientside — validation roadmap: from concept demo to business

*Written 2026-07-10. Follows the concept brief
([2026-07-10-patientside-concept.md](2026-07-10-patientside-concept.md)). The demo is done;
this document is about finding out whether anyone will pay.*

## Where we are

A polished concept demo — live Gemini features, launch film, published pricing — with **zero
validation instrumentation**:

- No email capture anywhere. Every visitor evaporates.
- No analytics. We can't see whether anyone reaches the analyzer, uploads a real quote, or
  clicks the (dead) paid CTA.
- "Demo mode — no checkout" — no willingness-to-pay signal.
- All clinics fictional, all sample quotes clean fixtures. Real quotes are phone photos of
  crumpled paper, LINE-chat screenshots, and mixed Thai/English PDFs.
- Public API routes call Gemini on our key with size limits but **no rate limiting or budget
  cap** — sharing the URL in a Facebook group could run up a real bill.
- Living on `patientside-nine.vercel.app` — a trust brand can't live on a vercel subdomain.

## The one question that matters

**Will a price-shocked 45+ westerner pay $49–99 to a website they found yesterday to analyze
a dental quote?** Everything below is ordered by how directly it answers that. Polish that
doesn't move this question waits.

---

## Product improvements (validation-first order)

### P0 — before sharing the URL anywhere

1. **Rate limiting + budget cap on the API routes.** Per-IP limits (e.g. 5 analyses/day),
   Vercel WAF or middleware, and a hard monthly Gemini spend cap with a graceful "demo is
   busy" state. The size limits in `site/src/lib/request.ts` are necessary but not
   sufficient.
2. **Privacy policy + upload handling statement.** Real quotes are health-adjacent personal
   documents. State plainly: processed in memory, not stored, not used for training; add
   explicit consent copy at the upload control. For a trust brand this is product, not
   compliance boilerplate.
3. **Email capture at the natural moment.** Not a newsletter box — gate the *takeaway*:
   "Email me my true-cost report (PDF)." The user has just seen 4 missing line items on a
   $14,000 quote; that's when they'll hand over an address. Store to a simple table
   (Vercel Postgres / Supabase) or a form backend.
4. **Analytics with a named funnel.** Plausible or PostHog (privacy-friendly matters here).
   Events: `sample_clicked` → `real_upload` → `analysis_completed` → `report_emailed` →
   `paid_cta_clicked`. The paid-CTA click on a dead button is the painted-door metric.

### P1 — willingness-to-pay instruments

5. **Painted door → real door.** Replace "Demo mode — no checkout" with a Stripe Payment
   Link at pilot pricing ($49 comparison, framed as "founding-patient rate, first 20") that
   leads to a manual-fulfillment flow: we run the comparison with the existing tooling and
   deliver by email within 24h. No new product needed — the tool already does the work;
   fulfilment is concierge.
6. **Real-quote robustness eval.** Collect 15–25 genuine Thai dental quotes (Facebook
   groups, Reddit threads, early users — redacted) into an eval set. Phone photos, skew,
   handwritten totals, Thai line items, multi-page emails. Fix the extraction failures this
   surfaces. The demo lives or dies on the first *real* upload, not the fixtures.
7. **Shareable redacted report.** A downloadable/linkable version of the analysis with
   patient identifiers stripped. The Facebook groups run on shared quotes — every shared
   report is an ad with the exact audience baked in.

### P2 — acquisition surface

8. **Content/SEO pages.** The single immersive page is a great demo and a poor acquisition
   surface. Add editorial pages targeting the actual high-intent queries: "dental implants
   Bangkok cost 2026 (itemized)", "how to compare Thai dental quotes", "Thailand dental
   warranty — what's actually covered". Publish the benchmark bands (dated, with freshness
   badges per the concept brief) — the data is the content moat, and every page funnels to
   the free analyzer.
9. **Real domain.** Buy patientside.com (or nearest credible variant) before any outreach;
   set up the email domain properly (SPF/DKIM) since deliverability of report emails is
   part of the product.
10. **First real dossiers.** Keep fictional ones labeled until the vetting process runs, but
    getting 3–5 real Bangkok dental clinics through the positive-evidence verification
    (documents sighted, materials confirmed, warranty in writing) is the moment the site
    stops being a demo. Requires the licensed-inspector arrangement from the concept brief —
    scope it, price it, do it once.

---

## Marketing & business validation

### Phase 0 — concierge validation (weeks 1–3, ~$0)

Do things that don't scale, in the places the customers already gather:

- **Communities**: Facebook groups for Thai dental tourism (several with 10k+ members),
  r/medicaltourism, r/dentalimplants, expat forums. Do not drop links. Offer value:
  *"I'll break down your Bangkok quote line-by-line for free — here's one I did"* with a
  redacted sample report. Run **10–20 free concierge analyses** by hand + tool.
- **After each free analysis**, offer the paid comparison at $49 pilot pricing. Track the
  conversion honestly. **3–5 paying strangers is the signal**; 0/20 with strong engagement
  means reprice or reframe; 0/20 with shrugs means the exclusion-flagging isn't landing and
  the concept needs surgery before any marketing spend.
- **Mystery-shop the incumbents.** Run one real quote through Dental Departures / Bookimed
  and a $1,500-tier flat-fee facilitator. Sharpen the comparison copy with what they
  actually deliver, not what we assume.
- **Interview every user.** Ten minutes each: what did the quote confusion cost you in
  stress/money, what would you have paid, whom do you currently trust.

### Phase 1 — repeatable channel (months 1–3)

- **SEO/content as the primary channel.** The 45+ demographic googles extensively and reads
  long-form before a five-figure decision. Benchmark-data pages + "true cost of X" posts,
  each ending at the free analyzer. Slow to compound — start now.
- **YouTube.** Dental-tourism vlogs and "my Bangkok dental trip" videos do serious numbers
  with exactly this audience. The launch film exists; cut explainer variants ("what your
  Thai dental quote isn't telling you — 4 real examples"). Comment substantively on trip
  vlogs as the honest-navigator voice.
- **Owned email.** Everyone captured at P0-3 gets a short sequence: what the checklist
  catches, a real anonymized comparison, the pilot offer.
- **Hold on paid ads.** Health-vertical ad review is unfriendly, implant keywords are
  expensive, and paid traffic on an unconverted funnel just buys data we can get free in
  the groups. Revisit after Gate 2.

### Phase 2 — partnerships that don't break the model (months 3–6)

- Home-country dentists/GPs who see returning patients' aftercare mess (Records Bridge is
  the wedge — it makes *their* life easier).
- Expat/retirement communities and their newsletters; travel insurance brokers.
- **Never clinics.** Any clinic money re-creates the conflict the brand exists to attack.

### Validation gates (in order — don't skip)

| Gate | Test | Pass |
|---|---|---|
| 1 | 20 concierge analyses in communities | Users report genuine surprise at exclusions; ≥1/3 grant an interview |
| 2 | Pilot pricing offered to every Gate-1 user | **5 paid comparisons from strangers** |
| 3 | Unit economics on those deliverables | ≤2h human time per paid comparison; Gemini + review cost ≪ price; no refund pattern |
| 4 | One full Rung-2 navigation package end-to-end | Real patient, real trip, written testimonial + case study |

Gate 4 passing = the point to invest in the real clinic dossiers, the entity, and possibly
first hire. Any gate failing = the cheapest possible place to have learned it.

### Pre-revenue legal checklist (before charging anyone)

- Entity: US LLC (~$300, fast) per the concept brief's structure; Stripe on the entity.
- Terms of service with the "information and coordination, never medical advice" framing
  already used in the product copy.
- Privacy policy (see P0-2).
- E&O insurance: get quotes now, bind before Rung-2/3 deliverables.

## What NOT to do next

- More visual polish or new Gemini features — the demo already over-delivers.
- Paid acquisition before Gate 2.
- Building self-serve fulfilment automation before concierge delivery proves people pay.
- Real-clinic verdicts or comparisons in public content (defamation guardrail — positive
  evidence only, fictional samples stay labeled fictional).
