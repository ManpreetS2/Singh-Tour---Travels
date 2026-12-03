# Whole-site design assessment (art direction + content)

Auditor: Claude (closing / Reviews-Contact-Footer owner), acting as design lead for the final pass.
Base: Codex `v4-integration` @ `e1c4a2e` (planner, route atlas and closing all integrated), production build (`next build --webpack`), Playwright Chromium at 1440 px and 390 px (2× touch), reduced-motion full-page captures sliced section by section.
Scope rule: findings only for sections owned by others (Header, Hero, Brand and Trust, Services, Destinations, Planner, Window, Atlas). Nothing outside Reviews, Contact, Footer, `credits`, and their docs was edited. Section IDs and component names below are the places to change.

**Resources.** The two Google Docs were not readable in the earlier closing pass (access denied, HTTP 401) and this pass did not retry; nothing here claims they were read. Guidance reused from [`closing-implementation-record.md`](closing-implementation-record.md) §2–4 (Taste Skill, UI UX Pro Max, Emil Kowalski `mobile-native` / `animation-performance` / `break-ui`, Rosewood / Singita / Aman live-site study) and [`RESOURCE-STANDARD.md`](RESOURCE-STANDARD.md). curated.design, godly.design and sitereel.ai were not re-opened; no new reference sites were fetched in this pass, so "luxury positioning" comments compare against the three studied hospitality/chauffeur-adjacent references, not new research. Real-device iOS Safari and Lighthouse were not run by me.

## What is working (keep)

- Hero, Destinations stage and Atlas are photograph-led and restrained: forest / ivory / brick with gold used only as a hairline accent. This is the right register for a chauffeur business and reads as premium, not template.
- One display voice (Anybody extended) against Bricolage body; Hindi appears only where it is brand (logo plaque, wordmark).
- The ST milestone mark is used consistently (header, About slab, Contact plaque, Footer lockup).
- Verified facts (address, Plus Code, phone, hours) are identical wherever they appear.

## Findings for Cursor (frontend implementation)

Ordered by visible impact. Each has a proposed change; none requires a redesign.

| # | Finding | Where | Evidence | Proposed change |
|---|---|---|---|---|
| C1 | **Five different left edges on desktop.** Hero copy starts at 24 px; About/Reviews/Contact/Footer at 120 px; Services and Destinations at 240 px; Planner at 168 px; Atlas at 100 px (1440 px viewport). The eye re-aligns at every section, which is the main reason the page feels assembled rather than composed. | `Hero.tsx`, `AboutBrand.tsx` (`.s2`), `Services.tsx` (`.s3`), `destinations.css` (`.s4`), `planner.css` (`.tp`), `atlas.css` | [`site-hero-desktop.jpg`](final-screenshots/site-hero-desktop.jpg), [`site-about-desktop.jpg`](final-screenshots/site-about-desktop.jpg), [`site-atlas-desktop.jpg`](final-screenshots/site-atlas-desktop.jpg) | Pick one content column (the closing sections use `max-width: 1200px` + `--s2-g` gutters, left edge 120 px at 1440) and use it for text blocks in every section. Full-bleed photography can stay full-bleed. Hero headline: align to the same edge instead of 24 px. |
| C2 | **Atlas map has an empty right half and colliding labels.** Nodes sit in the left ~55% of the frame; "Jaipur" label overlaps its own path; three Char Dham nodes have no labels. | `RoutesMap.tsx`, `atlas.css` | [`site-atlas-desktop.jpg`](final-screenshots/site-atlas-desktop.jpg) (also QA finding I6) | Re-fit node coordinates to the full frame, offset the Jaipur label, label or remove the unlabeled nodes. |
| C3 | **Window (Amber Fort) is the weakest image on the page.** Only hard-daylight, high-saturation frame in a dusk/golden sequence; hard cut from beige planner into it and out into forest Atlas; on a phone it is visibly soft (175 KB JPEG scaled to 2×); Jaipur already appears in Destinations (Hawa Mahal), so it is also a repeat. | `WindowOpens.tsx`, `public/images/v2/jaipur-amber-opt.jpg` | [`site-amber-desktop.jpg`](final-screenshots/site-amber-desktop.jpg), [`site-amber-atlas-mobile.jpg`](final-screenshots/site-amber-atlas-mobile.jpg) | Either (a) regenerate from the original `jaipur-amber.jpg` as AVIF/WebP at 1280/1920 + a 4:5 mobile crop, or (b) drop the interlude, since Atlas already follows the planner directly. If kept, replace the `A.Savin · FAL` caption with `Photo: A.Savin, Free Art License` linking to `#credits` (the footer now credits it; "FAL" is jargon). |
| C4 | **Mobile length.** 22,460 px tall at 390 px: Destinations 8,876 px (≈10 screens) and Planner 3,686 px. After Services the page asks for ~12 screens of scrolling before Reviews. | `Destinations.tsx` (`.s4c3`), `TripPlanner.tsx` | Section heights from the audit run | On ≤767 px show the "All twelve places" grid in a horizontally snapped row per region, or collapse each region; keep the stage-photo opener. |
| C5 | **Header "Routes" jumps past the planner** (QA I4). The reader meets Planner before Routes although the nav lists Routes first. | `Header.tsx` nav order, `page.tsx` | Nav order About, Destinations, Services, Routes, Plan, Reviews vs page order About, Services, Destinations, Plan, Routes | Reorder the nav to page order: About, Services, Destinations, Plan your journey, Routes, Reviews. (The Footer "On this page" list already follows page order: About, Services, Destinations, Plan your journey, Routes, Reviews, Contact.) |
| C6 | **Heading scale drifts.** H2s run from ~56 px (Atlas) through ~64 px (About, Planner, Reviews) to ~72 px (Services); the Contact finale is ~92 px by design. Wide extended type at large sizes flattens hierarchy when every section is nearly the same size. | `s2-h2`, `s3-h2`, `tp-h2`, `atlas-h2` | Screenshots | One H2 token (`clamp(2.1rem, 1rem + 4.2vw, 4rem)`, used by Reviews) for all mid-page sections; keep only Hero H1 and Contact larger. |
| C7 | **Stray Hindi wordmark.** After "Why travellers choose us" a single brick Hindi wordmark floats alone at the left with ~100 px of empty space after it. | `AboutBrand.tsx` | [`site-about-desktop.jpg`](final-screenshots/site-about-desktop.jpg) | Remove it (the logo slab above already carries the Hindi name) or right-align it to the rule above as a signature. |
| C8 | **Mobile-native baselines** (QA I2, I3): planner inputs 14 px (iOS focus zoom), `touch-action: auto` on controls, Atlas chip scroller not `pan-y`. The closing sections already set `touch-action: manipulation` and 16 px+ text. | `planner.css`, `atlas.css`, `globals.css` | `docs/qa-handoff-cursor-routes.md` | Apply the same rules globally (`a, button, summary { touch-action: manipulation; -webkit-tap-highlight-color: transparent }`; inputs `font-size: 16px`). Planner input size is verified fixed by `test:planner-ui` at 320 px. |

## Content and credibility findings

Counts are from the rendered page text on the integration build.

| # | Issue | Where | Proposed exact wording |
|---|---|---|---|
| T1 | **"personalized quote" appears eight times** (Brand 04, Services intro, Services card, How it works ×2, Planner intro, Contact). Reads as filler and as a promise repeated until it stops meaning anything. | `about.ts`, `Services.tsx`, `ServicesChoice.tsx`, `TripPlanner.tsx` | Keep it once in How it works step 2 ("We reply with a quote made for your trip."). Elsewhere: Services intro → "A private car with a driver, arranged around your plan. You choose the places and dates." · Services card → "Choose places and dates in the planner." · Planner intro → "Choose where to go, when and who is coming." · Brand 04 body → "Tell us where you are going, when, and how many of you." |
| T2 | **Spelling inconsistency.** "personalized" (US) against "travellers", "licences" (UK/Indian English). | same files | Use "personalised" wherever it survives T1, or drop it per T1. |
| T3 | **"private car with a driver … from Delhi" repeated six times** (Hero, Brand, Services ×2, How it works 03, Footer). | `Hero.tsx`, `about.ts`, `Services*.tsx` | Hero keeps it. Brand: "Singh Tour & Travels is a travel agency in Tilak Nagar, Delhi." (drop the second sentence). How it works 03 → "A driver takes you there and back." only if round trip is confirmed by the owner; otherwise "Travel with a driver." (the closing Footer line is already shortened to "A private car with a driver, for trips from Tilak Nagar, Delhi.") |
| T4 | **"Roads north from Delhi" is wrong for the default route.** The default selected corridor is the Golden Triangle (Agra, Jaipur), which is south and west. | `RoutesMap.tsx` | Heading → "Roads out of Delhi". |
| T5 | **Atlas lede uses internal/legal-sounding phrasing**: "Illustrative corridors only — not road geometry, travel times, or packages." "Packages" implies a product the business has not confirmed. | `RoutesMap.tsx` | "Illustrative routes, not to scale. Choose one, then add its places to your trip." |
| T6 | **"An editorial collection of places…"** is design vocabulary shown to customers. | `Destinations.tsx` | "Twelve places people travel to from Delhi. Open a photograph, add it to your trip, or name somewhere we have not shown." |
| T7 | **"Why travellers choose us"** is the most generic line on the page and the content beneath it (hours, drivers, address, quote) is process, not persuasion. | `AboutBrand.tsx` | "How we work" |
| T8 | **Atlas caption "FAL"** unexplained. | `WindowOpens.tsx` | See C3. |
| T9 | **Demo disclosures are honest but should be inventoried for launch**: hero "Concept demo" chip, planner "Demo mode — not sent to the business", Footer concept-demo line. All three must be removed or reworded together at go-live. | `Hero.tsx`, `JourneyLedger.tsx`, `Footer.tsx` | Listed in [`OWNER-CHECKLIST.md`](OWNER-CHECKLIST.md). |
| T10 | **Hindi spelling to confirm.** The brand uses "ट्रेवल्स"; the standard spelling is "ट्रैवल्स". It also mixes a Latin "&" into the Devanagari name. Both are legitimate brand choices, but only the owner can say which is the registered form. | `business.nameHindi`, `HindiNameMark`, `ShirorekhaMark` | Owner decision, recorded in the checklist. I did not change it. |

Unverified services / fleet shown by other sections (planner journey kinds: Local/city, Airport transfer, Pilgrimage; vehicle choices: Sedan, SUV, Tempo traveller; "Up to 3 places of your own"): copy is hedged ("A preference only. We confirm the vehicle with your quote."), which is acceptable for a demo; each needs owner confirmation before launch (checklist items 5 and 6).

## Photography sequence (hero → footer)

| Order | Frame | Tone | Geography / accuracy | Notes |
|---|---|---|---|---|
| 1 | Hero: Rohtang sunburst (Rajarshi Mitra, CC BY 2.0) | Dusk, rose to navy | Himachal, Pir Panjal; correct for "trips from Delhi" | Single-request art-directed crops verified (one hero request at all widths). |
| 2 | Services: Harsil road (Pexels) | Warm dusk, desaturated | Uttarakhand; fine | Contains a green road sign, a sharp but unusual focal point; keep. |
| 3 | Destinations stage: Shimla then 12 places | Golden hour | Each place matches its name; Rishikesh, Kedarnath, Vaishno Devi are Cursor's replacements and read correctly | Consistent 4:5 and 8:7 crops. |
| 4 | Window: Amber Fort (A.Savin, Free Art License) | **Daylight, saturated** | Jaipur; repeats Jaipur from Destinations | See C3: tonal break, soft on mobile. |
| 5 | Contact band: hero sunrise again | Dusk | Same photo as #1 | Intentional bookend. I reframed it (oversized, shifted so the ridge and rays sit left of centre) so it reads as the same range seen further along the road instead of a duplicate. Zero extra image bytes (shares the hero srcsets). |
| 6 | Footer | none | | The page ends on type and the milestone mark, not another photo. |

Repetition: two photos recur (hero in Contact; Jaipur in Destinations and Window). Both are deliberate or cheap to remove (C3). Rhythm: dusk, dusk, golden hour, **noon**, dusk. Removing or regrading #4 restores the sequence.

## Closing sections (mine): what I changed in this pass

See [`final-implementation-record.md`](final-implementation-record.md).
