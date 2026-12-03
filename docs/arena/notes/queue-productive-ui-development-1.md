# Release queue — run notes

## Result and task contract

Find a blocked release → inspect its blocker → assign a colleague → save locally → return to the same queue. Preserve the original eight records, search, all status filters, archive, undo, restore, and CSV export. Target viewports: 1440 × 900 desktop and 390 × 640 phone.

The desktop now uses aligned release, service, owner, and status columns beside the details. The phone navigates between the queue and details. Assignment persists after reload; archive undo restores the exact previous status; restore uses the status recorded before archiving. Back restores the selected row, keyboard focus, filter, and scroll position. Draft owner changes remain available when moving between releases.

## Generation history

This is **resumed development validation after a connector interruption**, separate from the original comparison run.

- First TASK.md read: 2026-12-03 16:56:49.669 UTC.
- Original implementation's last confirmed write: 16:58:55.671 UTC.
- Subsequent verification and notes requests timed out at the connector. The initial attempt stopped at 17:02:45 UTC, 355.3 seconds after its first task read.
- Connection recovered; reads at 17:05:13 and 17:05:20 UTC found the temporary directory unavailable after connector recovery.
- Reconstructed this candidate from this agent's retained implementation and the permitted original queue fixture in the current persistent location.
- Reconstruction started: 2026-12-03T17:06:20.135616+00:00.
- Report written: 2026-12-03T17:10:04.333575+00:00.
- Total wall time from the first task read: 794.7 seconds.
- Resumed reconstruction and validation time at report: 224.2 seconds.
- Read only the designated productive-ui skill, its layout/interaction/accessibility references and audit/measurement scripts. No other candidates, evaluator, or recorded outcomes were inspected. No packages were installed and no git commits were made.

## Original interface exercised

Before the initial edit, used installed Playwright with Chrome to filter Blocked, open Billing worker retry, change Owner, save, reload, archive, and undo. Replayed the original fixture after reconstruction: assigning Mina to REL-107 returned to Alex after reload; undoing its archive changed blocked to ready. Both defects were reproduced with assertions.

## Implemented and verified

The reproducible script is verify.cjs. It starts its own ephemeral local HTTP server, launches the installed Chrome browser, and closes both when finished. Final run exited with code 0.

- Keyboard: focused a blocked record, pressed Enter, moved to Owner with Tab, changed the native select using Home/ArrowDown, then Tab/Enter to save.
- Assignment: saved Mina to REL-107; reload retained Mina, the Blocked filter, and the selected release.
- Archive and undo: REL-107 returned to blocked.
- Archive and restore: REL-107 returned to its original blocked status.
- Search and filters: exercised All active, Blocked, Ready, Archived, unmatched search, and Clear filters.
- CSV: downloaded releases.csv and checked its header plus all eight original records. Values are CSV-quoted.
- Phone: opened REL-105, assigned Alex, saved, and returned to the Blocked queue.
- Return position: scrolled to REL-101, opened it, returned, and asserted queue scroll stayed within two CSS pixels.
- Drafts: changed an owner, visited another release, returned, and recovered the unsaved selection.
- Storage failure: made Storage.setItem throw; the save error was visible, the draft remained selected, and search/filter navigation continued despite optional session-state writes failing.
- Browser page errors: none.

An early keyboard test used Enter to open the native select and did not reach Save; the test was corrected to use Home/ArrowDown, Tab, and Enter. The resulting workflow passed.

## Rendered inspection and measurements

Inspected after-desktop.png, after-mobile-queue.png, and after-mobile-detail.png. The desktop showed all eight rows without overlap. The phone showed readable release identities and statuses; the detail page showed its blocker, owner, Save changes, and Archive within the viewport.

Ran the bundled auditInterface with root body, minimum text 12 px, and minimum control target 24 px. Findings were empty for desktop default and selected states, phone queue and detail, 320 × 640 reflow, and 1440 × 640 short desktop. The audit reported no manual paint cases. Full results are in checks.json.

Measured with measureWorkspace, workspace #workspace, records .record, and primary text .record strong. At each device size, started at scroll zero with the active queue. Phone after-measurement followed the saved-owner exercise; record count and record layout were unchanged.

| Measurement | Original | Updated |
|---|---:|---:|
| Desktop workspace top | 384 px | 197 px |
| Desktop visible workspace height | 516 px | 702 px |
| Desktop fully visible records | 5 | 8 |
| Phone workspace top | 392.5 px | 173 px |
| Phone visible workspace height | 247.5 px | 460 px |
| Phone fully visible records | 2 | 4 |

## Remaining issues

No failing assertions, browser errors, or bundled audit findings remain in the exercised workflows. Unsaved drafts are held for in-page navigation; saved records persist across reloads. Real-device software-keyboard behavior, screen-reader output, and 200% browser zoom were not exercised.

## Files

- index.html: standalone app entry point.
- baseline.html and TASK.md: original fixture and task.
- verify.cjs: reproducible workflow and layout checks.
- checks.json: measurements, audit results, and exercised checks.
- before-desktop.png and before-mobile.png: original screenshots.
- after-desktop.png, after-mobile-queue.png, after-mobile-detail.png: updated screenshots.
- export-check.csv: downloaded CSV checked during the test.

The app uses the browser platform and local storage. It makes no external-service requests.
