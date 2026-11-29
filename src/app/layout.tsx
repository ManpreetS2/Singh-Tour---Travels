import type { Metadata } from "next";
import { Anek_Devanagari, Mukta } from "next/font/google";
import "./globals.css";
import { business } from "@/lib/business";

/**
 * Font budget target: &lt;150 KiB where practical.
 * - Anek: Latin only (hero/display) — one weight, preloaded (LCP font).
 * - Mukta: Latin + Devanagari for Hindi lines + body — two weights, no preload.
 * Hindi in the hero uses Mukta via inheritance on lang=hi where needed.
 */
const anek = Anek_Devanagari({
  variable: "--font-anek",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  preload: true,
});

const mukta = Mukta({
  variable: "--font-mukta",
  weight: ["400"],
  subsets: ["latin", "devanagari"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: `${business.name} | Journeys from Delhi`,
  description: `${business.name} — Delhi travel agency. ${business.hours}. Rated ${business.rating} on Google from ${business.reviewCount} reviews. Call ${business.phoneDisplay}.`,
  openGraph: {
    title: business.name,
    description: `Delhi travel agency · ${business.hours} · ${business.rating} on Google`,
    locale: "en_IN",
    type: "website",
  },
};

/** Hint the LCP hero image early (next/image still optimizes). */
export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f6f1e7",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${anek.variable} ${mukta.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-ivory font-sans text-charcoal">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:bg-forest focus:px-4 focus:py-3 focus:text-ivory"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
