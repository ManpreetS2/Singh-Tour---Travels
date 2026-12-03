# Destination scroll regression

The production build at `3c611ba` moved the document up and down when selecting destinations from the index. For example, selecting a description that wrapped onto an extra line increased the height of the stage above the index by 28 px at 390 px wide. Chromium scroll anchoring moved the document down by the same amount to keep the index card in view. Selecting a shorter description reversed it. At 1440 px the name wrap moved the page by 68 px. The browser regression failed on the baseline with 28 px of drift while selecting Srinagar at 320 px.

The approved stage and photo remain the reference for this repair. `Destinations.tsx` overlays the catalog copy in a shared grid cell. Only the selected copy is visible and interactive, while the grid reserves the necessary space for the tallest combination at the current width and font size. `destinations.css` keeps the section padding independent of the fixed tray bar. Filtering updates in place without capturing the entire page in a view transition. The tray retains focus when removing an entry without requesting an automatic browser scroll.

The mobile quick actions bar also covered Review trip. A hit test on the baseline landed on SMS. The destination bar now sits immediately above the sitewide bar on portrait phones. Review trip remains an intentional scroll to the focused tray.

The layout and motion changes follow [Taste Skill’s rendered critique](https://github.com/leonxlnx/taste-skill/blob/952435f63acece7d2fcb4b4d3c1786c1c43603e0/skills/taste-skill/SKILL.md), [Emil Kowalski’s Break UI](https://github.com/emilkowalski/skills/blob/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/break-ui/SKILL.md), [Mobile Native](https://github.com/emilkowalski/skills/blob/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/mobile-native/SKILL.md), and [Review Animations](https://github.com/emilkowalski/skills/blob/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/review-animations/SKILL.md). The prior design review supplies the live references and approved visual direction. Turning off scroll anchoring would still let the cards move inside the viewport. Fixed line counts could clip content when text is enlarged. The grid approach requires no external code, assets, or dependencies.

The same selected destination on the local production builds, with reduced motion enabled.

| Viewport | Before | After |
| --- | --- | --- |
| Phone 390 × 844 | [Before](evidence/destination-scroll/before-390.jpg) | [After](evidence/destination-scroll/after-390.jpg) |
| Tablet 820 × 1180 | [Before](evidence/destination-scroll/before-820.jpg) | [After](evidence/destination-scroll/after-820.jpg) |
| Desktop 1440 × 900 | [Before](evidence/destination-scroll/before-1440.jpg) | [After](evidence/destination-scroll/after-1440.jpg) |

`npm run test:destination-scroll` checks every destination selection and collection filtering at 320, 390, 768, 1024 and 1440 px, plus touch navigation from Review trip to the tray. Keep this behavior test when merging specialist branches. Change the selectors if the approved UI changes.

The portrait hit target is visible in the [before](evidence/destination-scroll/before-tray.jpg) and [after](evidence/destination-scroll/after-tray.jpg) captures at 412 × 839 px. The [integration checklist](../INTEGRATION.md#lcp-calibration) records the timed measurements and remaining physical-device and screen-reader checks.
