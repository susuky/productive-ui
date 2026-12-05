# Packaged rendered-audit CLI

The existing auditInterface implementation now has an executable Playwright runner and JSON/SARIF output. The core and measurement chapter route to it; CI runs the four operated fixture checks. No new design score is generated.

The actual tests returned exit 0: readable controls yielded no findings; a deliberately defective rendered page yielded all five relevant findings and exit 2; its written SARIF reopened with the same findings; a missing preview returned exit 1 with executionSuccessful false. The complete output is test-output.txt.

Source: skills/productive-ui/scripts/audit-page.mjs. Reproduce from repository root with npm run test:audit.
