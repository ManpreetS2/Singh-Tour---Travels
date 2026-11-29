import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "./globals.css";
import { business } from "@/lib/business";

export const metadata: Metadata = {
  title: `${business.name} | Private car with driver from Delhi`,
  description: `${business.name} — private car with a driver for trips from Tilak Nagar, Delhi. ${business.hours}. Rated ${business.rating} on Google from ${business.reviewCount} reviews. Call ${business.phoneDisplay}.`,
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: business.name,
    description: `Private car with a driver from Delhi · ${business.hours} · ${business.rating} on Google`,
    locale: "en_IN",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F6F1E7",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  preload("/fonts/bricolage-display-500-w110.woff2", {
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
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-ivory font-sans text-charcoal">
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
