"use client";

import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

/** Sticky paper header; grows a hairline + faint lift once the page scrolls. */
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
        background: scrolled
          ? "color-mix(in srgb, var(--paper) 88%, transparent)"
          : "transparent",
        backdropFilter: scrolled ? "saturate(1.1) blur(6px)" : "none",
        borderBottom: `1px solid ${scrolled ? "var(--hairline)" : "transparent"}`,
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
          style={{ textDecoration: "none", color: "var(--ink)", display: "inline-flex", flexDirection: "column", lineHeight: 1.1 }}
        >
          <span
            className="font-mono"
            style={{ fontWeight: 600, letterSpacing: "0.22em", fontSize: "0.9375rem" }}
          >
            PATIENTSIDE
          </span>
          <span
            className="font-mono"
            style={{ color: "var(--ink-faint)", fontSize: "0.625rem", letterSpacing: "0.06em", marginTop: "0.15rem" }}
          >
            Paid by you. Never by clinics.
          </span>
        </a>

        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          <ThemeToggle />
          <a href="#analyzer" className="btn btn-primary" style={{ padding: "0.6rem 1rem" }}>
            Analyze a quote
          </a>
        </div>
      </div>
    </header>
  );
}
