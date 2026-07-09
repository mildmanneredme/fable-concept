// Patientside brand tokens (light "paper" palette) — the film must look like the site.
// Source: docs/plans/2026-07-10-brand-visual-direction.md
export const C = {
  paper: "#FAF6EF",
  paper2: "#F2EBDF",
  paper3: "#E7DECF",
  ink: "#0F1F33",
  inkSoft: "#4A5A70",
  inkFaint: "#8A94A6",
  jade: "#1E7A5F",
  jadeTint: "#E3EFE9",
  flag: "#C24A31",
  flagTint: "#F6E7E1",
  amber: "#B08215",
  amberTint: "#F4ECD9",
  black: "#0A0F16",
} as const;

// Type faces (self-hosted TTFs loaded in fonts.ts)
export const FR = "Fraunces"; // display, big numbers
export const PS = "Public Sans"; // body / ui
export const PM = "IBM Plex Mono"; // ledger, stamps, eyebrows

// Letterbox geometry for 2.35:1 inside 1920x1080
export const FRAME = { w: 1920, h: 1080 } as const;
export const LB_WIN_H = Math.round(FRAME.w / 2.35); // 817
export const LB_BAR_H = Math.round((FRAME.h - LB_WIN_H) / 2); // ~132

// Paper grain as an inline SVG-noise data URI (opacity applied at use site)
export const grainDataUri =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`
  );
