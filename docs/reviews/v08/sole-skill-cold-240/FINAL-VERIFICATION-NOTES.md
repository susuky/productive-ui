# Final verification corrections

## Original package CLI attempt

The reviewer's `--ready .tool-row` argument matched all eight tool buttons. Playwright's strict locator rejected it before the audit. Both CLI executions exited 1. Watch's outer process exited 0, but its recorded audit child exited 1. These originals remain in `v3-package-gates/`.

The corrected runner uses the unique `[data-select="T01"]`. Canonical package source is unchanged. Its watch experiment uses an isolated copy, introduces a low-contrast placeholder, observes the next report, restores the original CSS and observes recovery. This is a controlled detection probe, not a product defect discovered in normal use.

## V3 targeted run

The V3 desktop's package and axe checks were clean, and the keyboard skip route and full row names worked. The run then exported through the UI before taking its phone screenshot. Therefore `v3-targeted/first-phone.png` is a post-export state, not a pristine baseline. It remains preserved under its original filename.

That active state exposed a real 23.59 × 32 px dismiss target, below the configured 24 px minimum. The runner stopped on the package finding. Its unnecessary toggle reopened the data menu after the app had already closed it; this is also preserved in the screenshot.

## V4 correction

V4 preserves V3 and increases the notice dismiss width to at least 32 px, with 44 × 44 px on phone. Frequent phone row actions, reservation cancellation and dialog close targets also receive 44 px minimum touch areas. No data or state-transition code changes. Cache names isolate the version.

The new targeted runner captures both pristine same-fixture screenshots before interaction, then separately captures and audits the post-export state. It operates skip navigation, verifies full accessible row names and a normal exported fixture, opens long-holder details and the direct handoff, records actual current-loan editing controls, and rechecks both 200% text geometries after the touch change.

All failure reports remain intact. Product scoring remains unsealed; no competitor source has been read.
