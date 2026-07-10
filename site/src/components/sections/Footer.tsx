import { BrandGlyph } from "@/components/site/BrandGlyph";

export function Footer() {
  return (
    <footer className="footer-band">
      <div className="container" style={{ paddingBlock: "3.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "2rem", flexWrap: "wrap", alignItems: "flex-start" }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.55rem" }}>
              <BrandGlyph size={28} tone="light" />
              <span style={{ fontWeight: 650, fontSize: "1.0625rem", letterSpacing: "-0.01em", color: "#fff" }}>Patientside</span>
            </div>
            <p style={{ color: "#9AA1AC", fontSize: "0.8125rem", marginTop: "0.6rem" }}>
              Paid by you. Never by clinics.
            </p>
          </div>
          <nav aria-label="Footer" style={{ display: "flex", gap: "1.4rem", flexWrap: "wrap" }}>
            {[
              ["Analyze a quote", "#analyzer"],
              ["How it works", "#how"],
              ["Pricing", "#pricing"],
              ["Questions", "#faq"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="t-small"
                style={{ color: "#9AA1AC", textDecoration: "none" }}
              >
                {label}
              </a>
            ))}
          </nav>
        </div>

        <hr style={{ border: 0, borderTop: "1px solid rgba(255,255,255,0.1)", margin: "2rem 0 1.4rem" }} />

        <div style={{ display: "grid", gap: "0.6rem" }}>
          <p style={{ color: "#9AA1AC", fontSize: "0.8125rem", lineHeight: 1.5, margin: 0 }}>
            Patientside (concept). A patient-side navigator entity would contract with patients from
            their home country and take no clinic commissions.
          </p>
          <p style={{ color: "#9AA1AC", fontSize: "0.8125rem", lineHeight: 1.5, margin: 0 }}>
            Sample data throughout. All clinics, quotes, prices, and records are fictional and created
            for demonstration.
          </p>
          <p style={{ color: "#9AA1AC", fontSize: "0.8125rem", lineHeight: 1.5, margin: 0 }}>
            Ambient footage on this page is AI-generated (synthetic imagery), created for demonstration —
            not documentary footage of any real place.
          </p>
          <p style={{ color: "#9AA1AC", fontSize: "0.8125rem", lineHeight: 1.5, margin: 0 }}>
            Built as a concept demonstration — not a live service. Flagged for your review; not medical
            or financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
