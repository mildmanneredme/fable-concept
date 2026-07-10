"use client";

import { useEffect, useState } from "react";
import { BrandGlyph } from "./BrandGlyph";

const NAV = [
  ["How it works", "#how"],
  ["Pricing", "#pricing"],
  ["FAQ", "#faq"],
] as const;

/** White header; grows a hairline bottom border once the page scrolls. */
export function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: scrolled ? "color-mix(in srgb, var(--bg) 90%, transparent)" : "var(--bg)",
        backdropFilter: scrolled ? "saturate(1.1) blur(8px)" : "none",
        borderBottom: `1px solid ${scrolled ? "var(--line)" : "transparent"}`,
        transition: "background 0.2s ease, border-color 0.2s ease",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          paddingTop: "0.85rem",
          paddingBottom: "0.85rem",
        }}
      >
        <a
          href="#top"
          style={{
            textDecoration: "none",
            color: "var(--ink)",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.55rem",
          }}
        >
          <BrandGlyph size={28} />
          <span style={{ fontWeight: 650, fontSize: "1.0625rem", letterSpacing: "-0.01em" }}>Patientside</span>
        </a>

        <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
          <nav
            aria-label="Primary"
            style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}
            className="ps-header-nav"
          >
            {NAV.map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="t-ui"
                style={{
                  color: "var(--ink-secondary)",
                  textDecoration: "none",
                  padding: "0.5rem 0.7rem",
                  borderRadius: "8px",
                }}
              >
                {label}
              </a>
            ))}
          </nav>
          <a href="#analyzer" className="btn btn-primary" style={{ padding: "0.6rem 1rem", marginLeft: "0.4rem" }}>
            Analyze a quote
          </a>
        </div>
      </div>
    </header>
  );
}
