# Case viewer expectation update

The original Check workflow on Productive UI commit 8b0ddf44f90449b02ec539069b3512b302d02ad9 failed after operating all 476 views: its invalid-URL fallback still expected the historical Atlas185 desktop default. The new publication intentionally selects Atlas213 at the current desktop and phone defaults.

The candidate updates the two fallback expectations to the published current-default fields. The entire product/view loop, image dimensions, mode and reload checks, responsive controls, keyboard tests and original evidence checks remain present. Each selected view additionally checks its own task, review statement and report URL, so historical views retain historical judgments while current views use their current publication metadata.

[Original failure output](../../../../../evidence/v08/release-checks/integration-223/check8b-original-test-failure.log) · [Original test source](../../../../../evidence/v08/release-checks/integration-223/verify-products-before.mjs)

Execution and the replacement commit's full CI result will be appended after the candidate is applied. The original failed Check run remains attributable to its original commit.
