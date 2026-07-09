export function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--hairline)", background: "var(--paper-2)" }}>
      <div className="container" style={{ paddingBlock: "3rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "2rem", flexWrap: "wrap", alignItems: "flex-start" }}>
          <div>
            <p className="font-mono" style={{ fontWeight: 600, letterSpacing: "0.22em", fontSize: "0.9375rem", color: "var(--ink)" }}>
              PATIENTSIDE
            </p>
            <p className="font-mono" style={{ color: "var(--ink-faint)", fontSize: "0.75rem", letterSpacing: "0.06em", marginTop: "0.4rem" }}>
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
              <a key={href} href={href} className="t-small" style={{ color: "var(--ink-soft)", textDecoration: "none" }}>
                {label}
              </a>
            ))}
          </nav>
        </div>

        <hr className="hairline" style={{ margin: "2rem 0 1.4rem" }} />

        <div style={{ display: "grid", gap: "0.6rem" }}>
          <p className="disclosure">
            Patientside (concept). A patient-side navigator entity would contract with patients from
            their home country and take no clinic commissions.
          </p>
          <p className="disclosure">
            Sample data throughout. All clinics, quotes, prices, and records are fictional and created
            for demonstration.
          </p>
          <p className="disclosure">
            Ambient footage on this page is AI-generated (synthetic imagery), created for demonstration —
            not documentary footage of any real place.
          </p>
          <p className="disclosure">
            Built as a concept demonstration — not a live service. Flagged for your review; not medical
            or financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
