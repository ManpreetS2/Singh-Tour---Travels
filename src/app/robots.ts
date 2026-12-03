import type { MetadataRoute } from "next";
import { indexable, siteOrigin } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Let crawlers read the page's noindex directive on demo builds.
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: indexable && siteOrigin ? new URL("/sitemap.xml", siteOrigin).href : undefined,
  };
}
