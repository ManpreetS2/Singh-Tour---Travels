# Design resource standard

Use the [V4 design system](design-system.md) and the approved implementation as the starting point. Confirm scope and component ownership before editing. Keep established business facts, accessibility, and performance budgets in the acceptance criteria.

1. Read the owner’s engineering resources when available. Consult the primary source for each chosen technique. For a visual change, study two or three relevant live references at both mobile and desktop widths. Capture the useful principles and adapt them to this site’s identity.
2. Choose the smallest technique that solves the observed problem. Use existing React, CSS, typography, and licensed imagery first. Verify licensing and download cost before introducing external code, assets, or dependencies.
3. Render the actual build before and after at phone, tablet, and desktop widths. Review hierarchy, contrast over photography, long content, narrow widths, and touch targets. Exercise keyboard focus, reduced motion, and customer actions. Check the intended behavior at mobile sizes with touch input and record where physical-device testing remains due.
4. Reproduce defects before editing and recheck them on the built site. Run the relevant Playwright regressions and record Lighthouse profiles separately. Identify which LCP is a simulation and which is measured during throttling.
5. Commit a concise record with exact source URLs, the principles applied and why, affected files, rejected alternatives, before/after images, verification results, and remaining gaps. Use the [V4 production design review](production-design-review.md) as the evidence example.

Primary references for this project include [Taste Skill](https://github.com/leonxlnx/taste-skill) for art direction and [Emil Kowalski’s skills](https://github.com/emilkowalski/skills) for mobile, stress testing, and motion review.
