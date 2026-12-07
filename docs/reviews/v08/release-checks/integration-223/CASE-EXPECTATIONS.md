# Case viewer expectation update

The original Check workflow on Productive UI commit 8b0ddf44f90449b02ec539069b3512b302d02ad9 failed after operating all 476 views: its invalid-URL fallback still expected the historical Atlas185 desktop default. The new publication intentionally selects Atlas213 at the current desktop and phone defaults.

The candidate updates the two fallback expectations to the published current-default fields. The entire product/view loop, image dimensions, mode and reload checks, responsive controls, keyboard tests and original evidence checks remain present. Each selected view additionally checks its own task, review statement and report URL, so historical views retain historical judgments while current views use their current publication metadata.

[Original failure output](../../../../../evidence/v08/release-checks/integration-223/check8b-original-test-failure.log) · [Original test source](../../../../../evidence/v08/release-checks/integration-223/verify-products-before.mjs)

Applied and pushed as commit `9351ab784bb94f53a8ec0998d81e556960fd5b45`. The original [Check workflow](https://github.com/susuky/productive-ui/actions/runs/47922797589) completed successfully: all 476 product views, the full existing npm test suite, audit, export and diagram checks passed. [Every job step](../../../../../evidence/v08/release-checks/integration-223/original-check-jobs-9351.json) is retained. [Publish site](https://github.com/susuky/productive-ui/actions/runs/47922797669) and [Publish install branch](https://github.com/susuky/productive-ui/actions/runs/47922797459) also succeeded. The original failed Check run remains attributable to its original commit.

The published current case files, eight before/after images, two installed Skill files and four live desktop/phone views were read back against the committed source: [public delivery verification](../../../../../evidence/v08/release-checks/integration-222/public-release/verification.json).
