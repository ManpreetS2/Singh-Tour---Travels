/**
 * Photo-credit integrity: every credited photograph is current, linked and
 * listed once. Run: npx --yes tsx scripts/test-credits.mjs
 * (not wired into package.json on purpose: avoids a merge conflict there.)
 */
import fs from "node:fs";
import path from "node:path";
import { photoCredits, EXTRA_CREDITS } from "../src/lib/credits.ts";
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
ok("count = hero + places + extras", photoCredits.length === 1 + places.length + EXTRA_CREDITS.length);

// Stale-credit guard: every destination image on disk belongs to a credited place,
// and every credited place still has its image on disk.
const dir = path.resolve("public/images/destinations");
const onDisk = new Set(fs.readdirSync(dir).map((f) => f.split("-")[0] === "vaishno" ? "vaishno-devi" : f.split("-")[0]));
const ids = new Set(places.map((p) => p.id));
const orphan = [...onDisk].filter((id) => !ids.has(id));
ok("no destination image without a credited place", orphan.length === 0, orphan.join(","));
const missing = [...ids].filter((id) => !onDisk.has(id));
ok("every credited place has an image", missing.length === 0, missing.join(","));
// Hand-kept extras: matching files must still exist
for (const e of EXTRA_CREDITS) {
  let hasFile = false;
  if (e.place.startsWith("Harsil")) {
    hasFile = fs.readdirSync("public/images/services").some((f) => f.startsWith("harsil-road"));
  } else if (e.place.startsWith("Amber")) {
    hasFile = fs.readdirSync("public/images/v2").some((f) => f.startsWith("jaipur-amber"));
  }
  ok(`extra credit '${e.place}' still has its image`, hasFile);
}
if (failed) { console.error(`credits: ${failed} check(s) failed`); process.exit(1); }
console.log("credits: all checks passed");
