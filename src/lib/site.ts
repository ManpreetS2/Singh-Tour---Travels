function configuredOrigin(): URL | undefined {
  try {
    const url = new URL(process.env.SITE_URL ?? "");
    if (url.protocol === "https:" && url.href === `${url.origin}/`) {
      return url;
    }
  } catch {
    // Local and demo builds can run without a public origin.
  }
}

export const siteOrigin = configuredOrigin();
export const indexable =
  Boolean(siteOrigin) &&
  process.env.NODE_ENV === "production" &&
  process.env.SITE_INDEXABLE === "true" &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
