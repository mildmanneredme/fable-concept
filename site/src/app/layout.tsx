import type { Metadata, Viewport } from "next";
import { Fraunces, Public_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

// Display — Fraunces variable (opsz auto via font-optical-sizing; SOFT/WONK axes available)
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["opsz", "SOFT", "WONK"],
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: true,
});

// Body & UI — the "audit report" sans
const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
  adjustFontFallback: true,
});

// Ledger & stamps — tabular mono
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  weight: ["400", "500", "600"],
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "monospace"],
});

const SITE_URL = "https://patientside.example";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Patientside — Paid by you. Never by clinics.",
    template: "%s · Patientside",
  },
  description:
    "The flat-fee, patient-side navigator for Thai dental and medical travel. Turn opaque hospital quotes into honest, line-item, true-cost comparisons. Paid by you, never by clinics.",
  applicationName: "Patientside",
  keywords: [
    "medical tourism Thailand",
    "dental implants Bangkok",
    "true cost quote analysis",
    "patient-side navigator",
    "no commission facilitator",
  ],
  authors: [{ name: "Patientside" }],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Patientside",
    title: "Patientside — Paid by you. Never by clinics.",
    description:
      "Honest, line-item, true-cost comparisons of Thai dental and medical quotes. The only advisor on your side of the table.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Patientside — Paid by you. Never by clinics." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Patientside — Paid by you. Never by clinics.",
    description:
      "Honest, line-item, true-cost comparisons of Thai dental and medical quotes.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf6ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1826" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Set the theme before first paint to avoid a flash of the wrong palette.
const themeScript = `(function(){try{var t=localStorage.getItem('ps-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${publicSans.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
