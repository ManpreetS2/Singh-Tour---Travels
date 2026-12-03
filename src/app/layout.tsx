import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "./globals.css";
import { business } from "@/lib/business";
import { HindiNameSprite } from "@/components/icons/HindiNameSprite";
import { indexable, siteOrigin } from "@/lib/site";

const shareDescription = "Private car with a driver for trips from Delhi.";
const shareImages = siteOrigin
  ? [
      {
        url: "/images/hero-himalaya.jpg",
        width: 2400,
        height: 1600,
        alt: "Himalayan peaks above a sea of clouds",
      },
    ]
  : [];

export const metadata: Metadata = {
  title: `${business.name} | Private car with driver from Delhi`,
  description: `${business.name} — private car with a driver for trips from Tilak Nagar, Delhi. ${business.hours}. Rated ${business.rating} on Google from ${business.reviewCount} reviews. Call ${business.phoneDisplay}.`,
  metadataBase: siteOrigin,
  alternates: indexable ? { canonical: "/" } : undefined,
  robots: { index: indexable, follow: indexable },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: business.name,
    description: shareDescription,
    siteName: business.name,
    url: indexable ? "/" : undefined,
    images: shareImages,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: shareImages.length ? "summary_large_image" : "summary",
    title: business.name,
    description: shareDescription,
    images: shareImages,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#14271E",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  preload("/fonts/anybody-display-vf-wdth100-125-wght300-400.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });
  preload("/fonts/bricolage-text-400.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });

  return (
    <html lang="en-IN" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-ivory font-sans text-charcoal">
        <HindiNameSprite />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[10px] focus:bg-forest focus:px-4 focus:py-3 focus:text-ivory"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
