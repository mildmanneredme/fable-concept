import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// One family — Inter, the grotesque that carries the whole system.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
  adjustFontFallback: true,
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
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
