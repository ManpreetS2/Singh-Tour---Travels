# V4 integration checklist

## Inputs

| Role | Branch | Approved commit |
| --- | --- | --- |
| Common base | `v4-premium` | `0ff655d8d64a4dca281bd46a0534e2bd731404ce` |
| Production engineering | `v4-codex-production` | `fef1f62a411081bf54894ebbb61327f919230436` |
| Interactive route explorer | `v4-cursor-routes` | `46e77aa` (depends on `273100f`, based on `0ff655d`) |
| Premium trip planner | `v4-claude-planner` | In development; worktree is uncommitted and intentionally not integrated |
| Reviews, contact and footer | `v4-claude-closing` (local worktree) | `6754354` (based on `0ff655d`) |

Integrated branch: `v4-integration`. Cherry-pick commits are `cb9276c` (route explorer and scrolling), `d93fb53` (atlas visual polish), `ed0ef40` (route evidence screenshots), and `49237c2` (closing experience). The Codex production commits are ancestors of the integration branch.

The production branch also carries the [responsive design review and screenshot evidence](design/production-design-review.md). Record its approved head at integration time so the review fixes are included.

Cursor's route branch was fetched from `origin`; Claude closing was imported from the local design-agent worktree because no remote branch exists. The Claude planner worktree is still changing and contains uncommitted edits. Its current shared planner API is deliberately not treated as a final integration input. Re-read its implementation record and exact committed head when the owner publishes it.

## Phase 1 measurements

Lighthouse 12.8.2 and Chromium 140 against a local webpack production build. The mobile score was 93 and desktop was 100. Accessibility scored 100 on both. Simulated mobile LCP was 3.15 s. Mobile LCP observed during the DevTools-throttled navigation was 1.69 s with 4× CPU slowdown and 1.44 Mbps configured download throughput. These are local lab results from one run per profile.

The initial mobile navigation transferred about 181 KB of JavaScript across eight requests and one 56 KB hero AVIF. Desktop transferred about 228 KB of JavaScript across eleven requests and one 147 KB hero AVIF. Review the planner and route chunks after integration, since those components determine how much client code the page needs during navigation. The demo SEO score reflects intentional noindex.

The regression suite passed with demo delivery, mocked Telegram delivery and failure, destination handoff, planner reload persistence and a single hero request at mobile, tablet and desktop widths. A keyboard smoke check confirmed the skip link reaches the main section, internal fragment links resolve and reduced-motion mode disables hero image animation. Full manual accessibility verification and live private-chat receipt remain integration checks.

## Conflict review

- Page composition and shared CSS may be edited by multiple specialists. Keep the section anchors used by the header, mobile bar and calls to action. Check viewport and reduced-motion rules together.
- Route explorer and destination actions must use the approved planner store API. Preserve selected destinations, draft contact fields and compatibility with existing `stt-planner-v4` session data. Reconcile any browser-test locators changed by the new UI while retaining the original behavior checks.
- Keep the enquiry API's `delivered`, `reason`, `mode`, and field-error handling aligned with the planner. Build fallback summaries from the current draft. A delivery timeout leaves receipt uncertain and must offer the Call / SMS path.
- Planner drafts currently persist name, phone and optional email in same-tab session storage. The planner owner should review retention and clear behavior after submission or reset. Contact and planner copy should agree on where enquiries go and when fallback hands details to the user's phone or messaging app.
- Keep business contact details and feature flags consistent across header, planner, contact and footer. Retain credits for unchanged photography and fonts. Audit new embeds for privacy, keyboard access and eager downloads.
- If the deployment spans multiple instances, the enquiry limiter is per-instance. Confirm which upstream header identifies clients and whether the host can enforce a shared limit before enabling live delivery.

## Integration decisions and remaining owner confirmations

- Both destination fixes remain: Codex's fixed-size overlapping detail panel and `overflow-anchor`/focus restoration behavior, plus Cursor's reserved mobile trip-bar space, observer rAF debounce and removal of scroll-driven sticky/scrub behavior. `scripts/test-destination-scroll.mjs` exercises selection, filtering and tray navigation.
- `PlannerIsland` keeps `RoutesMap` under the existing `PlannerProvider`; the route atlas adds places through `addPlace(id, "routes")` and retains the `stt-planner-v4` session key. Claude planner is not integrated yet.
- `page.tsx` contains all current sections once. `globals.css` imports destinations, atlas and closing styles once. Closing retained the approved shared system; no GSAP package remains, and no route section uses ScrollTrigger.
- New route-photo sources and licence notes are in `CREDITS.md`; closing's reusable photo credits are in `src/lib/credits.ts`. Confirm the compiled asset/credit set before adding future images.
- Production headers preserve Codex security and immutable-in-practice image revalidation (`max-age=3600`, shared cache 24 hours), while retaining inquiry `no-store`. Sitemap/robots follow public indexability and preview deployments retain `noindex`.
- `design/design-system.md` now marks the displayed Google score/count as requiring owner confirmation. The hero remains frozen per instruction; confirm its existing rating claim before public promotion. Also retain the checklist entries for WhatsApp, Telegram delivery, hero-photo provenance, legal/trade styling, and Hindi copy. No real Telegram/private-chat delivery was attempted.
- Claude closing's own record reports no hydration error in the production webpack build but a pre-existing Turbopack GSAP chunk failure. GSAP was removed by Cursor; the integrated dev server is now checked separately below.

### Integration verification (completed branches only)

Local Next.js 16.4.6 development server on port 43217, Node 22.22.2:

- `npm run test:destination-scroll`: pass at 320, 390, 768, 1024 and 1440 px; Review trip hit-testing and focused tray navigation pass on Pixel 7 emulation.
- `npm run test:map`: pass portrait and landscape; 5 routes, selectable, no sticky map.
- `npm test`: pass all inquiry, mocked delivery/fallback, planner store/persistence, page metadata/hero request, destination scroll and production configuration checks.
- `npm ci`, `npm run lint`, `npm run typecheck`, `npm audit --audit-level=high`, and `npm run build`: pass; audit reports zero vulnerabilities.
- Turbopack dev check initially exposed a CSS loader-resolution error and a 404 for the nested `BelowFold` dynamic entry chunk. The redundant outer `next/dynamic` boundary was removed while keeping `WindowOpens` and `RoutesMap` lazy beneath `PlannerProvider`; the custom Tailwind Turbopack loader and its dependency were also removed in favor of Next's documented PostCSS support. On a clean `.next` cache, 412 px and 1440 px browser checks completed route selection and planner handoff with no console errors or HTTP errors.
- The Reviews section no longer repeats the hero's 4.6 / 30 score/count, and the unconfirmed claim was removed from SEO metadata. The frozen hero itself still requires owner confirmation before public promotion.
- Three alternating Lighthouse 12.8.2 mobile runs (Chromium 140, 412 px, 4× CPU, 1.44 Mbps) on the integrated webpack production build: simulated performance 93 for all runs; simulated LCP 3.220 / 3.229 / 3.230 s (median 3.229 s). DevTools-observed performance 100 for all runs; observed LCP 1.628 / 1.632 / 1.622 s (median 1.628 s). Desktop performance 100, LCP 0.726 s. Automated accessibility 100 on all seven runs. The measured lab LCP is below 2.5 s; simulated LCP remains above it. These are lab results, not field data.

Remaining integration input: the Claude planner's committed branch head and implementation record. After it is available, replay the checklist above, including trip data state, inbox delivery/fallback, and full production preview verification.

## Authorized integration

1. Fetch the approved refs. Create a separate branch such as `v4-integration` at the recorded base and merge the exact production and specialist SHAs. If a specialist branch depends on another, merge in dependency order. Record the resulting merge SHAs.
2. Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm audit`, `npm run build`, and `npm test` against the production build in demo mode. The suite checks destination scroll, tray navigation, discovery metadata, cache headers and enquiry request handling. Confirm that the preview emits `noindex`. Validate configured social image URLs and the canonical URL for the public build configuration.
3. Exercise every section at mobile, tablet and desktop widths. Check route selection and destination-to-planner handoff, edit and reload draft state, navigate links and carousel/dialog controls, and verify reduced-motion and keyboard focus behavior. Include a screen-reader pass for landmarks, control names, errors and status announcements.
4. Exercise delivery success and failures with mocked Telegram responses. Once separately authorized, use a synthetic enquiry in the approved private chat to confirm receipt. Verify Call / SMS links and the selected itinerary in the fallback summary.
5. Run `LIGHTHOUSE_MOBILE_RUNS=3 npm run lighthouse` against the same candidate with Chrome. Test cold navigations repeatedly and record median mobile and desktop performance and observed mobile LCP in the DevTools-throttled report. Gates are mobile performance ≥90, desktop ≥95, observed mobile LCP ≤2.5 s and accessibility 100 with manual checks. Confirm one initial hero request at each responsive size and review new image and JavaScript transfers against Phase 1.
6. Hand back the integration branch with the exact dependency SHAs, verification evidence and outstanding findings for approval.

## LCP calibration

The scroll and production candidate was tested in three alternating mobile pairs on the same local production build with Lighthouse 12.8.2 and Chromium 140, a 412 px emulated viewport, 4× CPU slowdown and browser storage reset. The simulated performance scores were 88, 93 and 91. The simulated median LCP was 3.19 s. The measured median was 1.71 s during DevTools request-level throttling. Desktop scored 100 and all profiles scored 100 for automated accessibility.

Lighthouse models a throttled navigation from an earlier trace in simulation mode. DevTools applies request delays and bandwidth limits while Chrome loads the page and records the paint directly. The reports also selected different LCP elements: the headline in simulation and the supporting hero paragraph in the throttled trace. The DevTools result meets the measured lab target. The simulation remains above 2.5 s and the mobile performance score dipped below 90 in one run. Keep both numbers visible and repeat the paired runs after integration. [Lighthouse 12.8.2 throttling documentation](https://github.com/GoogleChrome/lighthouse/blob/v12.8.2/docs/throttling.md)

The final pre-integration Codex build, including the portrait tray positioning fix, scored 94 mobile and 99 desktop with 100 automated accessibility on both. Its follow-up mobile pair measured 1.65 s under DevTools throttling and estimated 3.09 s in simulation. The integrated figures above supersede it for this branch.

## Shared planner checkpoint

The shared baseline is `56b705326ac0e123864c72fa35cd4e72fd15dc23` on
`origin/v4-integration`. It includes planner `12ce858`, closing `0982339`,
and Cursor QA `a150183`. The interlude bridges Destinations and the Atlas.
Both use the same planner provider as the configurator. The inquiry handler
keeps its streaming size limit, cross-site checks, honeypot, rate limiting,
timeout and Telegram confirmation. Configured delivery failures use live mode,
and responses omit customer details. Planner and credits scripts use the
lockfile-installed tools.

## Release and rollback checklist

- Integrate the completed UI, planner and design follow-ups. Run lint,
  typecheck, dependency audit and the full suite against the final preview SHA.
- Repeat the Chrome, Firefox and WebKit interaction checks and the paired
  Lighthouse measurements. Record physical-device and screen-reader coverage.
- Verify the preview SHA, noindex and demo inquiry behavior. Keep Telegram
  disabled in preview. Verify the canonical origin and sitemap in a separately
  configured local build before public release.
- Confirm the business details in the design system. Before enabling live
  inquiry delivery, confirm the private recipient, access, retention and host
  rate limiting. Mocked delivery verifies response handling. A real test
  requires separate authorization.
- Record the current production deployment ID and aliases before any future
  cutover. If an authorized cutover fails, restore that deployment using the
  Vercel dashboard, verify the public URL and inquiry configuration, and repair
  the candidate on its branch before retrying.

## Final consolidation and paint experiment

The tested Claude checkpoint is `22b82d1`, merging closing `9b1d2d1`
and planner `1468f51`. Vercel reported a successful preview deployment
for that SHA. Cursor's published `7012549` was merged on top of both
Claude branches, preserving the shared planner provider and the
destination panel sizing, scroll anchoring and reserved space.

The CSS comparison used two webpack builds of `22b82d1` on the same
machine, with only `experimental.inlineCss` toggled. Lighthouse 12.8.2
and Chromium 140 used the established mobile profiles.

| Inline CSS | HTML raw / gzip | Simulated mobile LCP | Observed mobile LCP |
| --- | --- | --- | --- |
| On | 443 / 96 KB | 3.163 s | 1.627 s |
| Off | 203 / 45 KB | 3.387 s | 1.817 s |

The on build includes a 120 KB style element and repeats its CSS in the
React Flight data. The off build moves it to two render-blocking style
requests (27 KB transferred). Simulated LCP selected the headline in
both builds. Applied throttling selected the support paragraph with
inlining and the headline without it. Applied first contentful paint
also rose from 0.961 s to 1.817 s with inlining off. Keep inlining for
this candidate. The current mobile hero already preloads its selected
responsive photograph and both above-the-fold fonts. The benchmark
transferred approximately 189 KB of scripts with either setting.

Preview delivery is explicitly disabled in code. The inquiry endpoint
still streams at most 16 KiB, checks its honeypot, and times out the
Telegram POST after eight seconds. Throttling is local to each server
instance and depends on a trusted forwarded client IP. The planner
retains drafts and confirmed receipt signatures in tab session storage
and lets visitors clear contact details. Its SMS fallback omits their
phone number and email. For external release gates, use the
[owner checklist](design/OWNER-CHECKLIST.md).
