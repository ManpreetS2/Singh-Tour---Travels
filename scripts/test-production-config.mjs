import assert from "node:assert/strict";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:43123";
const origin = process.env.TEST_INDEXABLE_ORIGIN;

const [page, robots, sitemap, photo, font] = await Promise.all(
  ["/", "/robots.txt", "/sitemap.xml", "/hero/rohtang-sunburst-mob-828.avif", "/fonts/bricolage-text-400.woff2"]
    .map((path) => fetch(new URL(path, base))),
);
for (const response of [page, robots, sitemap, photo, font]) assert.ok(response.ok, response.url);

const html = await page.text();
const robotsText = await robots.text();
const sitemapXml = await sitemap.text();
assert.match(robotsText, /^Disallow: \/api\//m);
if (origin) {
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, "public build must emit a canonical URL");
  assert.equal(new URL(canonical).href, new URL("/", origin).href);
  assert.match(html, /<meta name="robots" content="index, follow"/);
  assert.ok(robotsText.includes(`Sitemap: ${origin}/sitemap.xml`));
  assert.ok(sitemapXml.includes(`<loc>${origin}/</loc>`));
} else {
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(robotsText, /^Sitemap:/m);
  assert.doesNotMatch(sitemapXml, /<loc>/);
}

assert.equal(page.headers.get("permissions-policy"), "camera=(), microphone=(), geolocation=()");
assert.equal(photo.headers.get("cache-control"), "public, max-age=3600, s-maxage=86400");
assert.equal(font.headers.get("cache-control"), photo.headers.get("cache-control"));
const etag = photo.headers.get("etag");
assert.ok(etag);
await photo.arrayBuffer();
const revalidated = await fetch(photo.url, { cache: "no-cache", headers: { "If-None-Match": etag } });
assert.equal(revalidated.status, 304);
console.log(`PASS ${origin ? "public" : "demo"} discovery, permissions policy and photo revalidation`);
