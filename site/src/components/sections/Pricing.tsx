"use client";

import { Exhibit } from "@/components/site/Exhibit";
import { CheckGlyph } from "@/components/ledger/Glyphs";

interface Tier {
  eyebrow: string;
  name: string;
  price: string;
  priceNote: string;
  detail: string;
  features: string[];
  cta: string;
  recommended?: boolean;
}

const TIERS: Tier[] = [
  {
    eyebrow: "For a first look",
    name: "True-Cost analysis",
    price: "$0",
    priceNote: "free",
    detail: "One quote, read line by line.",
    features: ["One quote extracted line by line", "Every exclusion flagged", "True-cost delta", "Yours to keep"],
    cta: "Start free",
  },
  {
    eyebrow: "For two or more quotes",
    name: "True-Cost comparison",
    price: "$99",
    priceNote: "flat",
    detail: "Line quotes up side by side.",
    features: ["Two or more quotes, normalized", "Side-by-side red-flag cells", "Verified-price benchmark"],
    cta: "Choose plan",
  },
  {
    eyebrow: "For your whole trip",
    name: "Dental navigation package",
    price: "$450",
    priceNote: "flat",
    detail: "De-risk a $20,000 mouth.",
    features: [
      "A standardized treatment plan",
      "Three vetted-clinic quotes — materials & warranty verified",
      "A full trip plan",
    ],
    cta: "Choose plan",
    recommended: true,
  },
  {
    eyebrow: "For major surgery",
    name: "Major procedure navigation",
    price: "$1,200",
    priceNote: "flat",
    detail: "Surgery, IVF, orthopedic self-pay.",
    features: ["Records translation", "Consultation prep", "End-to-end coordination"],
    cta: "Choose plan",
  },
];

const ADDON = {
  name: "Aftercare bridge",
  price: "$250",
  detail: "Ninety days of structured check-ins, a GP-ready record pack, and provider escalation.",
};

function PriceBlock({ price, note }: { price: string; note: string }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: "0.4rem" }}>
      <span style={{ fontSize: "2.375rem", fontWeight: 700, letterSpacing: "-0.02em", color: "var(--ink)" }} className="tnum">
        {price}
      </span>
      <span className="t-small" style={{ color: "var(--ink-tertiary)" }}>{note}</span>
    </div>
  );
}

function TierCard({ t }: { t: Tier }) {
  return (
    <div
      className="card"
      style={{
        padding: "1.4rem",
        display: "flex",
        flexDirection: "column",
        gap: "1.1rem",
        ...(t.recommended
          ? { borderColor: "var(--accent)", boxShadow: "inset 0 0 0 1px var(--accent)" }
          : {}),
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", minHeight: "1.3rem" }}>
        <span className="t-eyebrow">{t.eyebrow}</span>
        {t.recommended && <span className="pill pill-accent">Most chosen</span>}
      </div>

      <div>
        <h3 className="t-card-title" style={{ color: "var(--ink)", margin: 0 }}>{t.name}</h3>
        <p className="t-small" style={{ color: "var(--ink-secondary)", marginTop: "0.35rem" }}>{t.detail}</p>
      </div>

      <PriceBlock price={t.price} note={t.priceNote} />

      <ul style={{ display: "grid", gap: "0.7rem", margin: 0, padding: 0, listStyle: "none", flex: 1 }}>
        {t.features.map((f) => (
          <li key={f} style={{ display: "flex", gap: "0.55rem", alignItems: "flex-start" }}>
            <span style={{ flex: "0 0 auto", marginTop: "0.1rem" }}><CheckGlyph size={16} color="var(--accent)" /></span>
            <span className="t-small" style={{ color: "var(--ink)" }}>{f}</span>
          </li>
        ))}
      </ul>

      <div>
        <button className={`btn btn-block ${t.recommended ? "btn-primary" : "btn-secondary"}`}>{t.cta}</button>
        <p className="disclosure" style={{ marginTop: "0.6rem", textAlign: "center" }}>Demo mode — no checkout.</p>
      </div>
    </div>
  );
}

export function Pricing() {
  return (
    <Exhibit
      id="pricing"
      label="Pricing"
      title="Published like a tariff. Paid like a flat fee."
      lede="The price is the brand. $450 to de-risk a $20,000 mouth — and not one baht of it comes from a clinic."
    >
      <div className="pricing-grid">
        {TIERS.map((t) => (
          <TierCard key={t.name} t={t} />
        ))}
      </div>

      {/* Add-on — slim full-width card */}
      <div
        className="card"
        style={{
          marginTop: "1rem",
          padding: "1.2rem 1.4rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1.2rem",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.9rem", flexWrap: "wrap" }}>
          <span className="t-card-title" style={{ color: "var(--ink)" }}>{ADDON.name}</span>
          <span className="pill pill-neutral">Add-on</span>
          <span className="t-small" style={{ color: "var(--ink-secondary)", maxWidth: "52ch" }}>{ADDON.detail}</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.9rem" }}>
          <span style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.02em", color: "var(--ink)" }} className="tnum">{ADDON.price}</span>
          <button className="btn btn-secondary">Add aftercare</button>
        </div>
      </div>

      {/* No-commission pledge card */}
      <div className="card" style={{ marginTop: "2rem", padding: "clamp(1.6rem, 4vw, 2.4rem)", maxWidth: "68ch" }}>
        <span className="pill pill-good" style={{ marginBottom: "1.1rem" }}>✓ No clinic commissions — ever</span>
        <p style={{ fontSize: "1.375rem", fontWeight: 600, lineHeight: 1.35, color: "var(--ink)", margin: "0.6rem 0 0", letterSpacing: "-0.01em" }}>
          We take no commission, referral fee, or kickback from any clinic or hospital — not now,
          not ever. If a clinic offers us one, we decline it, and we will tell you they offered.
          You are the only party who pays us, so you are the only party we answer to.
        </p>
        <p className="t-small" style={{ color: "var(--ink-secondary)", marginTop: "1.2rem" }}>— Patientside</p>
      </div>
    </Exhibit>
  );
}
