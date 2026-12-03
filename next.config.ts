import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const nextConfig: NextConfig = {
  // Playwright and local tooling often hit 127.0.0.1 while `next dev` serves localhost.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  images: {
    formats: ["image/avif", "image/webp"],
    // Include 390 for Moto-class LCP srcset
    deviceSizes: [390, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    // Allow hero qualities below the default 75
    qualities: [60, 65, 70, 72, 75],
  },
  // Paint hero/h1 before the CSS request waterfall + low-priority chunks.
  experimental: {
    inlineCss: true,
  },
  // Dev (Turbopack) CSS; production uses webpack + postcss (@tailwindcss/postcss).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withBundleAnalyzer(nextConfig);
