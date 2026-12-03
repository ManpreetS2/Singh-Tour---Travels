# v4-ui-polish — final handoff

**Branch:** `v4-ui-polish`  
**Reconciled with:** remote integration `637d759` (non-destructive merge)  
**Scope:** Shared visual/interaction polish — composition, Destinations compact mobile, Atlas, WindowOpens, nav/anchors, owned copy. No planner form internals; no Reviews/Contact/Footer structure edits.

## Defects resolved (final pass)

| Finding | Fix |
| --- | --- |
| C1 content edges | Shared `--page-g` / `--page-max`; Atlas drop 1240 override; hero/services/destinations/atlas align ~120px at 1440 |
| C2 Atlas map | Refit viewBox 360×520; Jaipur label offset; Kedarnath + Char Dham cluster label; destination stops exclude Delhi pickup |
| C3 Amber interlude | Dusk-graded AVIF/WebP 828/1280/1920; forest veil; caption `Photo: A.Savin, Free Art License` → `#credits`; EXTRA_CREDITS + CREDITS.md |
| C4 mobile length | Destinations ~8876px → ~3966px at 390; per-region horizontal snap rows (`min-width:0` on `.c3-g`) |
| C5 nav order | Header matches DOM: About → Services → Destinations → Routes → Plan → Reviews |
| C6 H2 scale | Mid-page sections use `--h2-mid` |
| C7 Hindi sign | Right-aligned signature under “How we work”; spelling unchanged |
| C8 touch / 16px | Global `touch-action: manipulation` + tap highlight; coarse 16px fields |
| Anchors | Section `scroll-margin-top: 0`; `html` scroll-padding only; Services→Plan double-rAF handoff delta 0 |
| T1–T6, T8 copy | Owned sections; planner “personalised/personalized” left to Claude |
| Dual chrome | `html.trip-bar-on` hides Call/SMS; trip bar includes Call |

## Verification (local)

- `npm run lint` — pass  
- `npm run test:map` — pass  
- `npm run test:credits` — pass (Amber + Harsil extras)  
- `npm run test:destination-scroll` — pass  
- Playwright multi-width: edges, atlas keyboard, trip bar, dest row overflow, landings — `final-verify.json` + `screenshots/final-*`

### Measured

| Metric | Before (assessment) | After |
| --- | --- | --- |
| Page height @390 | ~22,460px | ~17,178px |
| `#destinations` @390 | ~8,876px | ~3,966px |
| Atlas / plan / dest landings @1440 | excess offset | delta 0 vs scroll-padding |
| Services→Plan handoff | ~51px low | delta 0 |

## Resources applied

- `design/RESOURCE-STANDARD.md` / Taste Skill (calm photo bridge, no WebGL)  
- Emil mobile-native (bottom chrome, 16px, touch-action, safe-area; no scroll hijack)

## Do not regress

- Non-sticky Atlas / no GSAP ScrollTrigger  
- Destinations `overflow-anchor` + reserved `.s4c2` padding  
- `.c3-g { min-width: 0 }` required for mobile horizontal rows  
- `trip-bar-on` must clear on unmount / tray view  
- Hindi brand spelling (`ट्रेवल्स`) owner-only

## Remaining limitations

- Planner still contains one “personalized quote” (Claude-owned)  
- Footer “On this page” may list Plan before Routes while DOM is Routes→Plan (closing owner)  
- Destinations stage desktop copy remains editorial right-rail (intentional full-bleed photo)  
- Amber is still Jaipur geography (also in Destinations); kept with tonal/responsive fix rather than removal  
- Real-device iOS Safari / Lighthouse not re-run in this pass  

## Outside this branch

- Planner form internals / closing copy (Claude)  
- Production deploy (Codex / owner)
