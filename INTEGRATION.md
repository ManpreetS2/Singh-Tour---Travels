# V4 integration checklist

## Inputs

| Role | Branch | Approved commit |
| --- | --- | --- |
| Common base | `v4-premium` | `0ff655d8d64a4dca281bd46a0534e2bd731404ce` |
| Production engineering | `v4-codex-production` | `136cece9273323b5483474dcae50b731a3dfd99c` |
| Interactive route explorer | Pending specialist handoff | Pending |
| Premium trip planner | Pending specialist handoff | Pending |
| Reviews, contact and footer | Pending specialist handoff | Pending |

The production branch also carries the [responsive design review and screenshot evidence](design/production-design-review.md). Record its approved head at integration time so the review fixes are included.

The specialist heads were absent from the repository's remote refs during Phase 1. Record each exact branch, approved SHA, and prerequisite SHA before integrating. Confirm the common ancestor and inspect each diff from it. A branch that already includes another specialist's work may carry an extra dependency.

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

## Authorized integration

1. Fetch the approved refs. Create a separate branch such as `v4-integration` at the recorded base and merge the exact production and specialist SHAs. If a specialist branch depends on another, merge in dependency order. Record the resulting merge SHAs.
2. Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm audit`, `npm run build`, and `npm test` against the production build in demo mode. Confirm that the preview emits `noindex`. Validate configured social image URLs and the canonical URL for the public build configuration.
3. Exercise every section at mobile, tablet and desktop widths. Check route selection and destination-to-planner handoff, edit and reload draft state, navigate links and carousel/dialog controls, and verify reduced-motion and keyboard focus behavior. Include a screen-reader pass for landmarks, control names, errors and status announcements.
4. Exercise delivery success and failures with mocked Telegram responses. Once separately authorized, use a synthetic enquiry in the approved private chat to confirm receipt. Verify Call / SMS links and the selected itinerary in the fallback summary.
5. Run `npm run lighthouse` against the same candidate with Chrome. Test cold navigations repeatedly and record median mobile and desktop performance and observed mobile LCP in the DevTools-throttled report. Gates are mobile performance ≥90, desktop ≥95, observed mobile LCP ≤2.5 s and accessibility 100 with manual checks. Confirm one initial hero request at each responsive size and review new image and JavaScript transfers against Phase 1.
6. Hand back the integration branch with the exact dependency SHAs, verification evidence and outstanding findings for approval.
