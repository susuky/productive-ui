# CI correction for release 251

Release `b1766b3ecbd3e0e6bd0fb3529a57edf568fac5b0` published its site and install branch. Its original [Check run](https://github.com/susuky/productive-ui/actions/runs/48003611411) failed the document preview case: the test expected `# The goal` and `# A deliberate edit` to render as `h2`.

The delivered editor preserves Markdown levels 1–6. Both source headings render as `h1`. The correction updates those two existing assertions. The existing `## Next step` → `h2` assertion, complete source text, bold text, paragraph, list, outline navigation, before/after switching, keyboard save and reload checks stay in place.

## Native reproduction

`run-preview-check.py` exports the exact release's public documents and original fixture into a private directory, overlays the two-assertion test correction, and runs the complete original `verify-demo.mjs` in Chromium. All generated observations go to the owned evidence directory.

Result: **24 passed, 0 failed**, process exit **0**. The original failed CI log and the complete successful local log are retained.

- [Two-assertion patch](preview-check.patch)
- [Reproduction runner](run-preview-check.py)
- [Original failed CI output](../../../../../evidence/v08/release-checks/integration-251/ci-check-failure-1.log)
- [Complete native rerun](../../../../../evidence/v08/release-checks/integration-251/ci-preview-fix.log)
- [Native measurements](../../../../../evidence/v08/release-checks/integration-251/ci-preview-fix/measurements.json)
- [Exact source and exit](../../../../../evidence/v08/release-checks/integration-251/ci-preview-fix/reproduction.json)
