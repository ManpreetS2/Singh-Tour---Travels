# v4-ui-polish — Codex integration handoff

**Branch:** `v4-ui-polish`  
**Base:** Codex local `v4-integration` @ `0403d9c` (not yet on origin at branch creation)  
**Scope:** Shared visual/interaction polish — Destinations, Atlas, WindowOpens, mobile chrome, globals. No planner internals; no Reviews/Contact/Footer content edits.

## Defects resolved

| Defect | Fix |
| --- | --- |
| Mobile trip bar ∩ Call/SMS | One chrome: `html.trip-bar-on` hides `.mobile-sticky-bar`; trip bar includes Call + Review (`Destinations.tsx`, `destinations.css`, `globals.css`) |
| Atlas keyboard focus | Roving `tabIndex` + focus follows Arrow/Home/End (`RoutesMap.tsx`) |
| iOS input zoom (non-planner) | 16px on Destinations/Services/Contact coarse-pointer fields (`globals.css`) |
| Chip / control touch | `touch-action: manipulation` globally; atlas + collection chips `pan-x pan-y` |
| Low-contrast map labels | Brighter fills + dark stroke halo (`NorthMapSvg.tsx`) |
| Window→Atlas hard cut | Forest gradient veil + shared forest ground (`WindowOpens.tsx`) |
| Scroll stability | Preserved; probes still 0 negative jumps |

## Visual / motion

- Atlas detail enter (280ms ease-out); reduced-motion → none  
- Collection filters: horizontal snap scroll on narrow phones  
- Tighter Destinations→Atlas padding after cinematic bridge  
- Press feedback on atlas items / trip-bar actions  

## Verification

- `npm run lint` — pass  
- `npm run test:map` — pass  
- `npm test` — see CI/local log  
- Playwright: dual-bar `call.display:none`, keyboard focus moves with selection, overflow clean at 320/768/1024  

Evidence: `docs/design-evidence/ui-polish/` (`verify.json`, `screenshots/`)

## Resources applied

- `design/RESOURCE-STANDARD.md`  
- Emil mobile-native (bottom chrome, 16px inputs, touch-action, safe-area)  
- Emil review-animations (short ease-out detail enter; no scroll-scrub)  
- Taste Skill place/service calm motion (photo bridge, no WebGL)  

## Do not regress

- Non-sticky Atlas / no GSAP ScrollTrigger  
- Destinations `overflow-anchor` + reserved `.s4c2` padding  
- `trip-bar-on` must clear on unmount / tray view  

## Outside this branch

- Planner form internals (Claude 1)  
- Closing copy/structure (Claude 2)  
- Final merge to `v4-integration` / production (Codex)
