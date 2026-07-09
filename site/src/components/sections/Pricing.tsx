"use client";

import { Exhibit } from "@/components/site/Exhibit";

const TARIFF = [
  {
    tier: "Free",
    name: "True-Cost analysis",
    detail: "One quote, extracted line by line, with every exclusion flagged. Yours to keep.",
    price: "$0",
  },
  {
    tier: "Rung 1",
    name: "True-Cost comparison",
    detail: "Two or more quotes normalized side by side, plus the verified-price benchmark.",
    price: "$99",
  },
  {
    tier: "Rung 2",
    name: "Dental navigation package",
    detail: "A standardized treatment plan, three vetted-clinic quotes with materials and warranty verified, and a trip plan.",
    price: "$450",
  },
  {
    tier: "Rung 3",
    name: "Major procedure navigation",
    detail: "Surgery, IVF or orthopedic self-pay — with records translation and consultation prep.",
    price: "$1,200",
  },
  {
    tier: "Add-on",
    name: "Aftercare bridge",
    detail: "Ninety days of structured check-ins, a GP-ready record pack, and provider escalation.",
    price: "$250",
  },
];

export function Pricing() {
  return (
    <Exhibit
      id="pricing"
      letter="H"
      label="Pricing"
      title="Published like a tariff. Paid like a flat fee."
      lede="The price is the brand. $450 to de-risk a $20,000 mouth — and not one baht of it comes from a clinic."
    >
      <div className="tariff">
        {TARIFF.map((t) => (
          <div key={t.name} className="tariff-row">
            <div className="tariff-tier">
              <span className="font-mono t-micro" style={{ color: "var(--ink-faint)", letterSpacing: "0.08em", textTransform: "uppercase" }}>{t.tier}</span>
              <span className="t-title" style={{ display: "block", marginTop: "0.2rem" }}>{t.name}</span>
            </div>
            <p className="t-body" style={{ color: "var(--ink-soft)", margin: 0, maxWidth: "52ch" }}>{t.detail}</p>
            <span className="font-mono tariff-price">
              {t.price === "$0" ? "Free" : (
                <>{t.price}<span style={{ color: "var(--ink-faint)", fontSize: "0.6875rem" }}> flat</span></>
              )}
            </span>
          </div>
        ))}
      </div>

      {/* No-commission guarantee — a signed statement */}
      <figure
        className="paper-raised"
        style={{ marginTop: "3rem", padding: "clamp(1.6rem, 4vw, 2.6rem)", maxWidth: "62ch" }}
      >
        <hr className="hairline" style={{ marginBottom: "1.4rem" }} />
        <blockquote style={{ margin: 0 }}>
          <p
            className="font-display"
            style={{ fontStyle: "italic", fontSize: "clamp(1.25rem, 2.6vw, 1.6rem)", lineHeight: 1.35, color: "var(--ink)", margin: 0, fontWeight: 420 }}
          >
            We take no commission, referral fee, or kickback from any clinic or hospital — not now,
            not ever. If a clinic offers us one, we decline it, and we will tell you they offered.
            You are the only party who pays us, so you are the only party we answer to.
          </p>
        </blockquote>
        <figcaption className="font-mono" style={{ marginTop: "1.4rem", color: "var(--ink-soft)", fontSize: "0.8125rem", letterSpacing: "0.04em" }}>
          — Patientside
        </figcaption>
      </figure>
    </Exhibit>
  );
}
