/**
 * Photo-credit integrity: every credited photograph is current, linked and
 * listed once. Run: npm run test:credits (tsx)
 */
import fs from "node:fs";
import path from "node:path";
import { photoCredits, FILE_CREDITS } from "../src/lib/credits.ts";
import { places } from "../src/lib/destinations.ts";
import { HERO_CREDIT } from "../src/lib/hero-images.ts";

let failed = 0;
const ok = (name, cond, detail = "") => {
  console.log(`${cond ? "PASS" : "FAIL"} ${name}${!cond && detail ? ` — ${detail}` : ""}`);
  if (!cond) failed++;
};

ok("hero credit is listed", photoCredits.some((c) => c.sourceUrl === HERO_CREDIT.url && c.author === HERO_CREDIT.author));
for (const p of places) {
  ok(`place ${p.id} credited (${p.credit}, ${p.license})`, photoCredits.some((c) => c.sourceUrl === p.creditUrl && c.author === p.credit && c.license === p.license));
}
ok("no duplicate source URL", new Set(photoCredits.map((c) => c.sourceUrl)).size === photoCredits.length);
ok("every credit has place, author, licence and https source", photoCredits.every((c) => c.place && c.author && c.license && /^https:\/\//.test(c.sourceUrl)));
const unlinked = photoCredits.filter((c) => !c.licenseUrl).map((c) => `${c.place}: ${c.license}`);
ok("licences without a deed link are only 'Public domain'", unlinked.every((u) => /Public domain$/.test(u)), unlinked.join("; "));
ok("count = hero + places + extras", photoCredits.length === 1 + places.length + Object.keys(FILE_CREDITS).length);

// Stale-credit guard: every destination image on disk belongs to a credited place,
// and every credited place still has its image on disk.
const dir = path.resolve("public/images/destinations");
const onDisk = new Set(fs.readdirSync(dir).map((f) => f.split("-")[0] === "vaishno" ? "vaishno-devi" : f.split("-")[0]));
const ids = new Set(places.map((p) => p.id));
const orphan = [...onDisk].filter((id) => !ids.has(id));
ok("no destination image without a credited place", orphan.length === 0, orphan.join(","));
const missing = [...ids].filter((id) => !onDisk.has(id));
ok("every credited place has an image", missing.length === 0, missing.join(","));
// Every hand-kept credit's file must still exist on disk (no stale entries).
for (const key of Object.keys(FILE_CREDITS)) {
  const full = path.resolve("public/images", key);
  const dirOf = path.dirname(full);
  const base = path.basename(full);
  const exists = fs.existsSync(full) || (fs.existsSync(dirOf) && fs.readdirSync(dirOf).some((f) => f.startsWith(base)));
  ok(`file credit '${key}' still has its image`, exists);
}

// Uncredited-photo guard: every photograph path referenced from src/ outside the
// data-driven sets (hero, destinations) must have a FILE_CREDITS entry.
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const f = path.join(d, e.name);
  return e.isDirectory() ? walk(f) : /\.(tsx?|css)$/.test(e.name) ? [f] : [];
});
const refs = new Set();
for (const f of walk("src")) {
  const text = fs.readFileSync(f, "utf8");
  for (const m of text.matchAll(/\/images\/(services\/[a-z0-9-]+?(?=-(?:21x9|4x5|\d))|v2\/[A-Za-z0-9_.-]+\.(?:jpe?g|webp|avif|png))/g)) refs.add(m[1]);
}
for (const r of refs) {
  const key = r.replace(/-(?:mobile-)?\d+\.(?:jpe?g|webp|avif)$/, "");
  if (r.startsWith("v2/")) {
    ok(`referenced photograph '${r}' exists`, fs.existsSync(path.resolve("public/images", r)));
  }
  ok(`photograph '${r}' has a footer credit`, Object.hasOwn(FILE_CREDITS, key), "add it to FILE_CREDITS in src/lib/credits.ts");
}
if (failed) { console.error(`credits: ${failed} check(s) failed`); process.exit(1); }
console.log("credits: all checks passed");
