"use client";

import { Exhibit } from "@/components/site/Exhibit";

const FAQ = [
  {
    q: "Are you doctors? Is any of this medical advice?",
    a: "No. Patientside reads documents and coordinates logistics. Nothing here is medical, dental, or financial advice. Every flag is framed for your review, and clinical decisions stay between you and a licensed provider.",
  },
  {
    q: "How are you paid?",
    a: "Only by you, in published flat fees. We take no commission, referral fee, or kickback from any clinic or hospital. That independence is the whole product — and, not incidentally, our legal footing.",
  },
  {
    q: "How does the quote analysis avoid making things up?",
    a: "Extraction is structured, and “not found in this document” is a first-class answer. If your quote does not state the implant brand, we mark it missing — we never infer a value to fill a gap. Flags say “for your review”, never “verified safe”.",
  },
  {
    q: "Are the clinics on this site real?",
    a: "No. Siam Smile Institute, Sukhumvit 33 Dental Studio and Chao Phraya International Dental are fictional clinics created for this demonstration. Every sample surface is labelled as such.",
  },
  {
    q: "How current are the benchmark prices?",
    a: "Thai medical prices move quickly, so every benchmark is dated and carries a freshness badge. We would rather show you a dated range than a confident number that has quietly gone stale.",
  },
  {
    q: "What does aftercare actually include — and not include?",
    a: "Structured check-ins, a GP-ready record pack, and escalation to your own provider. It does not include diagnosis or triage. Anything clinical is handed to a licensed clinician; we are the bridge, not the doctor.",
  },
  {
    q: "What happens to my documents?",
    a: "Nothing you drop in is stored by this site. To read a document, it is sent to Google's Gemini API, which produces the analysis you request and nothing else. In this concept demonstration the built-in samples ship with the site; a production build would apply the same rule — processed for your analysis, never retained here.",
  },
];

export function Faq() {
  return (
    <Exhibit
      id="faq"
      letter="J"
      label="Questions & disclosures"
      title="The careful print, in plain sight."
      lede="If a claim matters, it belongs where you can read it — not buried in a footer."
    >
      <div style={{ maxWidth: "70ch" }}>
        {FAQ.map((f) => (
          <details className="faq" key={f.q}>
            <summary className="t-body">{f.q}</summary>
            <p className="t-body" style={{ color: "var(--ink-soft)", marginTop: "0.9rem", maxWidth: "62ch" }}>{f.a}</p>
          </details>
        ))}
      </div>

      <div className="paper-card" style={{ marginTop: "2.5rem", padding: "clamp(1.4rem, 3vw, 2rem)", maxWidth: "72ch" }}>
        <p className="t-eyebrow" style={{ marginBottom: "1rem" }}>Disclosures</p>
        <div style={{ display: "grid", gap: "0.9rem" }}>
          <p className="t-small" style={{ color: "var(--ink-soft)", margin: 0 }}>
            Patientside provides document intelligence, curation, and coordination. It is not a
            medical or dental practice, a facilitator paid by clinics, or a tour operator. Patients
            contract and pay hospitals directly.
          </p>
          <p className="t-small" style={{ color: "var(--ink-soft)", margin: 0 }}>
            All figures, quotes, clinics, and records on this site are fictional samples created for
            demonstration. They are not offers, endorsements, or comparative verdicts on any real
            provider.
          </p>
          <p className="t-small" style={{ color: "var(--ink-soft)", margin: 0 }}>
            Flagged for your review — not medical or financial advice.
          </p>
        </div>
      </div>
    </Exhibit>
  );
}
