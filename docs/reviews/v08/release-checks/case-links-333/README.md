# Case-viewer evidence links: use the selected publication

The existing case-viewer test stopped at the first GitHub-hosted evidence link because it required every link to share the preview server's origin. The viewer intentionally links nine original repository files on GitHub. The original CI failure is retained in [first-ci-failure.log](../../../../../evidence/v08/release-checks/case-links-333/first-ci-failure.log).

## Change

`scripts/verify-products.mjs` now compares every displayed evidence label and fully resolved URL with the publication selected in the viewer. It uses that same publication when checking the report. Local links still require an actual HTTP 200 and a nonempty response. For the nine explicit links to this repository on GitHub, the test reads the exact referenced file from the checked-out source and records its path and byte count.

The first correction tried fetching GitHub's rendered file pages during the full viewer run and received HTTP 429. Its [first candidate source](verify-products-first-candidate.mjs), [failure log](../../../../../evidence/v08/release-checks/case-links-333/case-links-test.log) and [result](../../../../../evidence/v08/release-checks/case-links-333/first-candidate-result/results.json) remain available. The final test verifies the displayed URL and the corresponding repository source directly.

The product viewer, product definitions, screenshots and application runtime were unchanged by this repair. [Complete test-source diff](changes.patch).

## Observed result

The final existing viewer suite passed:

| Check | Observed result |
|---|---:|
| Products | 6 |
| Complete historical and current views | 524 |
| Local evidence links with HTTP 200 and nonempty bodies | 200 |
| Exact GitHub-linked repository files read | 9 |
| Uncaught application errors | 0 |

The suite operates every before/compare/after mode and preserves the selected product, view and mode after reload. It also operates keyboard selection, the comparison slider and the 1440px, 390px and 320px layouts.

[Final log](../../../../../evidence/v08/release-checks/case-links-333/case-links-final.log) · [Complete final result](../../../../../evidence/v08/release-checks/case-links-333/final-case-result/results.json)

The deployed site was separately observed over real HTTP at revision `7a4ed5f6ee6b8ce4d19feefe96c332c02437532b`: all **273 requests** matched the built publication, covering 26 sitemap routes, current case imagery, application source and selected original evidence. [Public observation](../../../../../evidence/v08/release-checks/cache-update-331/public-http-current.json).

## Existing CI follow-through

`run-remaining-gates.py` runs the existing studies, Margin, queue, festival, audit, export and diagram commands against the owned source workspace. It adds no new test assertions. All ten commands completed with exit 0. [Recorded commands and exits](../../../../../evidence/v08/release-checks/case-links-333/remaining-gates/results.json).
