# Cursor routes — design & engineering evidence

Branch: `v4-cursor-routes`  
Base: `origin/v4-premium` @ `0ff655d`

## Resources consulted

| Resource | Link | Applied |
| --- | --- | --- |
| Taste Skill house rules | https://github.com/leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md | One job per section; photographic place pages (no WebGL/shader scenes); equal content edges; restrained micro-interactions |
| UI UX Pro Max (via 10-repos doc) | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | Keep system tokens; avoid generic card grids and pill clusters |
| Emil Kowalski — review animations | https://github.com/emilkowalski/skills/blob/main/skills/review-animations/SKILL.md | Deleted WindowOpens scroll-scrub (unjustified / layout-fighting); UI press `scale(.97)` under 300ms on atlas buttons |
| Scroll Craft | https://github.com/nateherkai/scroll-craft | Rejected pinned scrollytelling for S5; variety without continuous camera flight |
| GSAP skills | https://github.com/greensock/gsap-skills | Rejected ScrollTrigger scrub for routes (native scroll must stay user-owned) |
| Professional refs | Singita / SUJÁN / Oberoi / Blacklane / Wheely (live) | Editorial dark atlas panel, clear chauffeur CTA pairing, quiet labels |
| Owner doc (accessible) | https://docs.google.com/document/d/1JQBR4G0qatpcC-b_iKq04ihTwqojlsKd0nJ3EiCt2bw/edit | Use Ponytail-style reuse; do not install every skill |
| Owner doc (blocked) | https://docs.google.com/document/d/1d148V6uLbkHy-gMT6BAwbumZUVLPXNmPUqbq0RhfPdk/edit | Google sign-in required in this environment — limitation recorded |

## Techniques rejected

- GSAP ScrollTrigger scrub + sticky chapter pin for S5 (scroll instability risk; removed unused `gsap` dependency).
- Passing `BelowFold` as Server Component children into `PlannerIsland` (context lost; `usePlanner` crashed SSR).
- Cloud-agent recovery / `v4-s5-recovery` (not on remote; no local cloud workspace for `bc-dda949c0-…`).
- Paid map APIs / Google Maps embeds.

## What shipped

### Services (S3)
- How-it-works desktop rail now accounts for column **gap** so the line meets first→third dot centres.
- Verified in `screenshots/services-how-desktop.png` (rail through three dots).
- Files: `src/app/globals.css`

### Destination Explorer (S4)
- Reserved mobile trip-bar padding (no height jump when the bar toggles).
- `overflow-anchor: none` on the section; bar IO updates debounced via rAF.
- Copy polish on stage lede.
- Replaced three weaker photographs:
  - Rishikesh → Lakshman Jhula (Snehrashmi, CC BY-SA 4.0)
  - Kedarnath → clearer daylight temple (Shaq774, Public domain)
  - Vaishno Devi → higher-quality night encode (Baap8969, CC0)
- Files: `src/components/Destinations.tsx`, `src/app/destinations.css`, `src/lib/destinations.ts`, `CREDITS.md`, `public/images/destinations/*`

### Interactive Route Atlas (S5)
- Selection-driven SVG atlas (keyboard listbox + click).
- Desktop: map + numbered corridor rail + selected detail (no sticky sidebar).
- Mobile: map + horizontal corridor chips + detail; bottom padding clears Call/SMS bar.
- Illustrative disclaimer retained; no fabricated times/distances/prices.
- “Add N to trip” uses planner store `addPlace(..., "routes")` and preserves existing selections.
- No sticky map, no ScrollTrigger; unused `gsap` removed.
- Critique pass: removed redundant per-item blurbs, duplicate map caption, and sticky panel clipping.
- Files: `src/components/RoutesMap.tsx`, `src/app/atlas.css`, `src/components/PlannerIsland.tsx`, `src/app/page.tsx`, `scripts/map-coverage.mjs`

### Scroll stability
- Removed WindowOpens desktop scrub sticky.
- Removed routes sticky/GSAP pin.
- Destinations bar no longer changes document height.
- Mobile wheel probe Destinations→Routes: **0 negative scroll jumps**.

## Screenshots

- `screenshots/atlas-desktop.png` / `atlas-mobile.png`
- `screenshots/destinations-desktop.png` / `destinations-mobile.png`
- `screenshots/services-how-desktop.png` / `services-how-mobile.png`

## Verification

- `npm run lint` — pass
- `npm test` / `npm run test:map` — pass
- Manual: atlas route selection, add-to-trip, keyboard arrows on listbox
- Codex coordination: production branch had hero animation cleanup only; Destinations scroll ownership taken here

## Limitations / Codex handoff

- Full Lighthouse / multi-browser matrix not re-run in this pass (use Codex production gates).
- Google Doc #1 inaccessible without owner login.
- Previous cloud-agent unfinished work inaccessible.
- Sibling Claude branches (`v4-claude-planner`, `v4-claude-closing`) not merged — integrate separately.
- Unverified business facts (fleet, WhatsApp, rating) unchanged.
