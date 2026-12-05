# Independent rendered checks and source-change monitoring

The shipping audit can now run Productive UI's rendered checks and the separately maintained axe-core engine in one actual browser session. The project uses @axe-core/playwright 4.14.1. Original axe violations, passes, incomplete checks and per-node rule documentation remain in the JSON and SARIF result.

The source watcher runs an initial audit, then runs again after changes to the specified source directories. It queues changes made during a running check and records each completion and exit code. The CI workflow runs the same permanent consumer test.

## Actual consumer result

A real HTTP preview displayed a named, readable 44 px button with the invalid value aria-pressed="sometimes". The existing rendered engine returned zero findings. The independent engine reported aria-valid-attr-value against that real button. SARIF retained the same rule and the full independent result.

The watcher then ran both engines on the bad preview. Changing the actual HTML source to aria-pressed="false" caused a second audit automatically. The second report contained zero findings. All four consumer checks passed.

The first integration used Playwright's browser.newPage convenience method. Axe rejected it with its documented newContext requirement and the CLI returned execution failure. That original source, SARIF and failed process remain attached. The corrected implementation uses browser.newContext and context.newPage; no rule was disabled.

[Original attempt and successful actual reports](https://github.com/susuky/productive-ui/tree/main/evidence/v08/independent-audit-29).

[Official integration](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright) · [Axe API](https://github.com/dequelabs/axe-core/blob/develop/doc/API.md).
