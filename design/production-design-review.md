# Production design review

## Scope and sources

Reviewed the approved V4 design system, the Rohtang hero, the compact header, and the production browser checks. The work addresses narrow-screen typography, contrast, and motion using the existing brand, photo credits, and customer actions.

- Read both owner documents. The inventory called for selective use of animation tools and before/after verification. The production stack called for matching each resource to a specific bottleneck and reusing the existing implementation when it suffices. [AI Coding Stack](https://docs.google.com/document/d/1d148V6uLbkHy-gMT6BAwbumZUVLPXNmPUqbq0RhfPdk/edit) and [Production Stack](https://docs.google.com/document/d/1JQBR4G0qatpcC-b_iKq04ihTwqojlsKd0nJ3EiCt2bw/edit)
- **Shakti Himalaya.** A pale serif headline and sparse navigation sit over a single dominant landscape on desktop. On mobile, the masthead folds to a menu, the image reframes in portrait, and the story continues into a separate light reading surface. That composition informed the decision to protect the mountain silhouette and finish the headline within a compact, distinct text block. The reference’s carousel and floating chat add controls our hero does not need. [Live site](https://www.shaktihimalaya.com/)
- **Black Tomato.** The desktop page sets the headline, compact uppercase navigation, and two primary actions against wide mountain footage. Mobile crops tighter, wraps the heading and keeps the enquiry action near the menu. That separation of media and action informed keeping Singh’s two 52 px stacked controls easy to reach. Video, carousel transitions, and a newsletter overlay would compete with the hero’s enquiry path. [Live site](https://www.blacktomato.com/)

## Implementation

- **Taste Skill** uses real photography, deliberate type and spacing, and screenshot critique at multiple widths. In `src/app/globals.css`, the 320 px headline now follows the two authored phrases. The existing forest scrim covers the bright sky behind the copy on narrow screens. The tablet and desktop framing retains the established spacing, typography and Rohtang crop. [Taste Skill source](https://github.com/leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/SKILL.md)
- **Mobile-native and break-ui** informed the 320 × 568 stress case and touch/keyboard checks. `src/components/Header.tsx` restores the intended two-line wordmark through tighter gaps at narrow widths. The Call and Menu controls keep 44 px minimum heights. The production-page test checks for headline wrapping, horizontal overflow and a duplicate hero request in that viewport. [Mobile-native](https://github.com/emilkowalski/skills/blob/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/mobile-native/SKILL.md) and [Break UI](https://github.com/emilkowalski/skills/blob/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/break-ui/SKILL.md)
- **Review animations and animation performance** favor motion with a purpose and compositor-friendly properties. `src/components/Hero.tsx` and `src/app/globals.css` remove the infinite movement from the scroll cue while retaining its link to About. The remaining hero motion uses transform and opacity and honors reduced motion. Removed an unused scrim keyframe. [Review animations](https://github.com/emilkowalski/skills/blob/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/review-animations/SKILL.md) and [Animation performance](https://github.com/emilkowalski/skills/blob/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/animation-performance/SKILL.md)
- Considered a split-text reveal, scroll-driven media engine, and JS timeline. The defect was legibility and fit on first paint, so scoped CSS resolved it without delaying the heading or adding downloads. The checked Taste, Emil, GSAP skill and Scroll Craft sources use MIT licenses. React Bits uses MIT plus Commons Clause. This pass borrows principles without copying assets or source, and adds no packages. [React Bits](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) and [Scroll Craft](https://github.com/nateherkai/scroll-craft/blob/75d81f74e83692add18cd7a8a8e078b8a887a579/plugins/nateherk-design/skills/scroll-craft/SKILL.md) and [GSAP performance](https://github.com/greensock/gsap-skills/blob/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-performance/SKILL.md)

## Screenshot evidence

Same local production route and Chromium viewport before and after. The phone captures show the typography and scrim corrections. The wider captures document the framing and action hierarchy.

| Viewport | Before | After |
| --- | --- | --- |
| Phone 320 × 568 | [Before](evidence/before-phone.jpg) | [After](evidence/after-phone.jpg) |
| Tablet 820 × 1180 | [Before](evidence/before-tablet.jpg) | [After](evidence/after-tablet.jpg) |
| Desktop 1440 × 900 | [Before](evidence/before-desktop.jpg) | [After](evidence/after-desktop.jpg) |

## Verification

The production build, lint, typecheck and full regression suite passed. Playwright found one hero request at 320, 412, 820 and 1440 px. At 320 px, the heading fit its two authored lines, the page fit the viewport, and the Call and Menu targets measured at least 44 px high. Touch opened the menu, Escape returned focus to its trigger, the keyboard skip link reached main content, and the planner link navigated to its section. Reduced-motion emulation disabled hero image movement.

The viewport and touch checks used Chromium emulation. Physical-device and full screen-reader verification remain on the integration checklist.

Lighthouse 12.8.2 with Chromium 140 scored 92 for mobile performance, 100 for desktop performance, and 100 for automated accessibility on both profiles. Mobile LCP measured 1.69 s under DevTools throttling at 4× CPU slowdown and about 1.44 Mbps configured download throughput. The simulated mobile LCP estimate was 3.18 s. These are single local runs against the production build. The dependency audit reported zero known vulnerabilities.
