# Codex integration handoff — `v4-cursor-routes`

## Merge input

- Branch: `v4-cursor-routes`
- Base ancestor: `v4-premium` @ `0ff655d8d64a4dca281bd46a0534e2bd731404ce`
- Do not merge into `main` / `v4-premium` from this specialist branch without the owner’s integration pass.

## Scope delivered

1. Services how-it-works rail alignment (gap-aware).
2. Destinations scroll stability + photo replacements (Rishikesh, Kedarnath, Vaishno Devi).
3. S5 Interactive Route Atlas (replaces sticky/GSAP chapter map).
4. Removed unused `gsap` dependency.

## Integration notes

- `PlannerIsland` now owns dynamic `BelowFold` (WindowOpens + RoutesMap) so RoutesMap stays inside `PlannerProvider`.
- Atlas adds places via `addPlace(id, "routes")` — preserve existing `placeIds` / session key `stt-planner-v4`.
- `scripts/map-coverage.mjs` expectations changed: selection + non-sticky map (no pin constancy).
- Conflict surfaces: `page.tsx`, `globals.css`, planner island composition, destination credits.

## Outside scope (flagged)

- Claude planner / closing-section work on sibling branches.
- Codex production hero/responsive edits on `v4-codex-production`.
- Owner confirmation still needed for fleet, WhatsApp, live rating claims.
- Cloud agent `bc-dda949c0-…` and `v4-s5-recovery` were not recoverable from GitHub.

## Checks already green here

`npm run lint`, `npm test` (including updated map coverage).
