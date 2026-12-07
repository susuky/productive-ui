# Training Atlas integration 171 — deployed frontend and complete native verification

**The final frozen frontend is deployed at [Training Atlas](https://app.training-atlas.workers.dev/). The 320×568 view at measured 2× text moves its first set input from y478.375 to y361.563. Native weight and repetition replacement, Undo, Redo, one Save, Reload and a complete fresh-account restoration pass with all 98 original records and both original attachments preserved.**

Publication: **2026-12-07 10:08:55 UTC**. Public browser observation: **10:09:00 UTC**, HTTP 200, no page errors, matching entry assets and normal authentication.

## Shipped source and behavior

The actual frontend includes the earlier 166/167 work, the 174 history/preferences composition, and the 178 native numeric-editing correction. Current concurrent source changes were preserved during integration. The source changes keep ordinary browser editing history intact while background synchronization completes; keep a completed set completed on focus; expose the existing save flow; retain the coach trigger for keyboard focus return; shorten the mobile workout label to Log; and place the coach in the existing mobile header row.

The final visual inspection caught a real intermediate regression: the anchored coach retained a floating launcher's 96px bottom margin. At 390×480 the first set input moved down to y374.266. The scoped `#shell-coach-anchor .page-coach-launcher { margin:0; }` correction restores the row, with the final input at y285.266. Original failed screenshots and geometry remain under `final-native/`; corrected evidence uses `final-layout-native/`.

Source evidence: [initial integration](../../../../../evidence/v08/release-checks/integration-171/actual-source-integration.json), [layout integration](../../../../../evidence/v08/release-checks/integration-171/layout-source-integration.json), [native controls integration](../../../../../evidence/v08/release-checks/integration-171/final-source-integration.json), [topbar correction](topbar-margin.patch), [complete native editing patch](final-native-editing-and-controls.patch).

## Same complete workload, matched views

Both builds imported the complete cold161 native archive through the application's restore interface. The selected original session is `ae818f33-af9b-4e96-88b0-0ea4d3e9d1be`, “Lower A — longer warm-up, patient first rep.” The complete data contains 9 exercises, 6 sessions, 18 blocks, 48 sets, 6 plans, 6 plan versions, 1 training block, 2 media assets and 2 media links. Screenshots were captured before the intentional numeric edit, so every visible set value is matched.

| Viewport | Text | First set input before | Final after | Vertical gain |
| --- | --- | ---: | ---: | ---: |
| 1440×960 | Normal | 282.188px | 282.188px | 0px |
| 1440×960 | 2× | 481px | 481px | 0px |
| 390×480 | Normal | 291.266px | 285.266px | 6px |
| 390×480 | 2× | 395.172px | 317.172px | 78px |
| 320×568 | 2× | 478.375px | 361.563px | 116.812px |

All ten frames retain the complete field values. Measured 2× font sizes and finite line heights have zero mismatches and zero uncovered rendered elements. Root font remains 16px and zoom remains 1. No frame has horizontal document overflow.

[Raw matched geometry](../../../../../evidence/v08/release-checks/integration-171/final-layout-native/matched-layout.json) · [Capture procedure](capture-frozen-layout.py)

### 320px, actual 2× text

Before:

![Original integrated153 frontend with the complete cold161 session at 320×568 and actual 2× text](../../../../../evidence/v08/release-checks/integration-171/final-layout-native/screenshots/before-session-320x568-2x.jpg)

After:

![Deployed integration171 with the same complete session, viewport and actual 2× text](../../../../../evidence/v08/release-checks/integration-171/final-layout-native/screenshots/after-session-320x568-2x.jpg)

## Native editing and complete restoration

Ordinary keyboard input runs at 80ms per character while the actual synchronization indicator changes. Weight performs **75 → 77.5 → Undo 75 → Redo 77.5 → one Save → Reload 77.5**. Repetitions perform **5 → 12 → Undo 5 → Redo 12 → one Save → Reload 12**. Both operations wait for the visible Saved locally state before Reload. Focus alone keeps the row completed; the saved/reloaded row is completed.

The complete native comparison finds exactly four changed fields in one original set: weight, repetitions, revision 2→4, and updatedAt. The other **97 records**, all IDs, all array order, full notes, program/session relationships and every other field remain equal. Both media records retain their entire metadata and full bytes: **17,346-byte JPEG** and **12,834-byte PNG**.

The after-edit archive then enters a genuinely empty runtime and profile through Select complete backup → Confirm or resume restore. The native interface reports **Restored 98 records and 2 attachments**. A new native export preserves every record and both media entries. Its only record-envelope differences are 99 expected account-owner remaps, including the header owner. The restored session visibly shows weight 77.5 and repetitions 12.

[Complete verification](../../../../../evidence/v08/release-checks/integration-171/final-layout-native/native-verification.json) · [Full recursive comparisons](../../../../../evidence/v08/release-checks/integration-171/final-layout-native/raw/) · [Original native archive](../../../../../evidence/v08/atlas-cold-161/native-exports/offline-complete.atlas) · [Before and after/fresh archives](../../../../../evidence/v08/release-checks/integration-171/final-layout-native/native-exports/) · [Export procedure](native-final-procedure-v2.py) · [Comparison procedure](verify-native-final.py)

Native backup creation can reuse an unchanged snapshot. The first test assumed that each click would increase the article count; that failed assumption and its output are retained. The completed procedure observes the actual returned backup ID, follows that item in the native refresh response, clicks its corresponding Download button and checks the existing native header ID. The edited snapshot receives a new ID and complete changed data.

## Frozen build and actual deployment

The build uses a thin source snapshot with **495 inputs**, the existing dependencies, public media and notices. TypeScript exits 0 in **43.871s**; Vite exits 0 in **24.208s**. The frozen source remains unchanged throughout the build. Earlier actual-source builds and all concurrency failures remain recorded.

The existing service receives 342 frontend files, with index and service worker replaced after assets. Previous assets remain available. The served index, entry JavaScript and entry CSS match the full built bytes. The existing backend PID, service state, environment and configuration remain equal. Actual source was neither staged nor committed; the deployment performed no database writes or backend restart. Six later concurrent source changes remain untouched and are listed in the deployment receipt.

Entry JavaScript: `/assets/index-Cbyd7Id6.js`.

Entry stylesheet: `/assets/index-DxfL5Py2.css`.

[Build inputs and result](../../../../../evidence/v08/release-checks/integration-171/frozen-layout-build.json) · [TypeScript result](../../../../../evidence/v08/release-checks/integration-171/frozen-layout-typecheck.json) · [Build procedure](build-frozen-layout.py) · [Deployment receipt](../../../../../evidence/v08/release-checks/integration-171/deployment/deployment.json) · [Public browser observation](../../../../../evidence/v08/release-checks/integration-171/deployment/public-browser.json) · [Deployment procedure](deploy.py)

The first deployment invocation selected the system Python, which lacked Playwright, and exited before any deployment action. The completed invocation uses the existing browser-test Python environment. Both outputs are retained.

## Review attribution

Cold161's sealed 86/100 remains attached to its operated Atlas153. Cold176 independently operates the earlier frozen integration171 build `/assets/index-B1pGGHqu.js` with its own preregistered original workload. Its source remains unchanged. The review task was archived before its final report and score could be sealed; its Phase 1 draft remains unsealed. The final deployed `/assets/index-Cbyd7Id6.js` has the additional observed topbar-margin correction and coherent later frontend snapshot. This integration report records measured behavior and deployment; independent scores remain attached to the builds actually reviewed.
