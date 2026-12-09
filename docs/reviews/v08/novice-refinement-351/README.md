# Silver Room · actual refinement 351

The final candidate is **351-v5**, built from the complete 340 application and the complete 345 workspace. The original 13 work orders, 4 drafts, 83 history entries and 28 original files remain intact. The completed workspace contains **15 orders, 4 drafts, 104 history entries and 33 files**.

[Side-by-side comparison](comparison.html) · [Neutral reviewer entry](REVIEWER-START.md) · [Complete application source](final-source/app.js) · [Source changes](source-changes.patch).

## Actual changes

The desktop now gives a single film roll the full working area. The queue and work order scroll independently, and the selected queue item stays visible. The queue count reflects the active filter and pending intakes. A second, contact-sheet composition was implemented and captured with the same complete records; the workbench composition keeps the next processing action earlier in the page.

The work also exposed defects during real operations. Incoming file downloads could apply an old state after a user advanced a roll. User actions and incoming merges now use the latest completed state. A processing confirmation left the phone body locked after its dialog closed; closing now consistently releases the modal state.

A later, ordinary intake reproduced a synchronization acknowledgement race: the server accepted the new order, a local payment and two stage advances followed, then an immediate reload treated those later edits as conflicts. The client now stores the submitted version before sending it and recognizes that accepted version when reconnecting. Finally, historical order snapshots are copied when the event is created, so subsequent payment and stage edits preserve the original event's content.

Imported historical entries remain unchanged. The new immutable snapshots were exercised through actual Undo/Redo, not just through source inspection.

## Matched before/after observations

| Observation | Before | Final candidate |
|---|---|---|
| Single-roll desktop working width | 413 CSS px | 846 CSS px |
| Selected queue entry | Outside the 1000px viewport | Entire selected row visible |
| Incoming original file plus local stage change | Stage returned to 收件 | Stage stayed 沖片 |
| Phone scroll after confirming delivery | Body stayed locked at scrollY 0 | Normal scroll, 0 → 600 |
| Complete pending intake, NT$160 payment, two stage advances, immediate reload | v3: no payment and both rolls 收件 on the work order | v5: NT$160 and both rolls 沖片 |
| Creation snapshot after later actions | v4: snapshot changed with the order | v5: zero payments and both rolls 收件 |
| Undo all four new operations, then Redo | Retained diagnostic source | Creation-only Redo restores the original moment; all Redo restores the complete current order |

[Incoming-file benchmark](../../../../evidence/v08/novice-refinement-351/matched-concurrent-arrival-benchmark.json) · [Reload and history benchmark](../../../../evidence/v08/novice-refinement-351/matched-reload-and-history-benchmark.json) · [Actual history round trip](../../../../evidence/v08/novice-refinement-351/v5-history-roundtrip.json).

## Complete real work

The first new customer brought two rolls with full bilingual processing instructions and two original request files. The work included a saved and reopened draft, a NT$200 deposit and NT$480 final payment, Undo/Redo, processing and delivery of both rolls, and a real downloadable customer handoff. The recipient downloaded both original files and their bytes matched.

A phone intake was saved, reopened and continued offline. After the first empty restore, its second roll and original instructions arrived. The order was completed for NT$660, with NT$160 paid and both rolls moved into processing. The whole browser and server were then stopped. After the first offline navigation, the operator added a full processing note and a new original file, advanced the first roll to scanning, reloaded and downloaded that file. Reconnecting preserved the entire native workspace exactly.

[Recipient downloads](../../../../evidence/v08/novice-refinement-351/recipient-original-byte-comparison.json) · [Final offline work](../../../../evidence/v08/novice-refinement-351/v5-cold-offline-real-work.json) · [Online return](../../../../evidence/v08/novice-refinement-351/v5-online-return-comparison.json).

## Cold start and two empty restores

All 55 tracked owned processes were gone and ports 26900–26919 were closed. Only the browser controller was restarted. Its page began at about:blank with offline already enabled; the first application navigation returned through the service worker. All five cached source files matched the final source. The entire 15-order native workspace matched its pre-shutdown export, and a deliberately uncached transport request failed.

The final source's first restore started from 0 orders, 0 drafts, 0 history and 0 files. It imported the complete 14-order, 31-file workspace. Substantial new intake, payment, processing and offline work followed. The second restore used another new runtime and profile, again verified empty, then imported the full 15-order, 33-file result. The full state and every original file matched.

[Shutdown proof](../../../../evidence/v08/novice-refinement-351/v5-cold-shutdown-proof.json) · [First offline navigation](../../../../evidence/v08/novice-refinement-351/v5-true-cold-offline-complete-native-results.json) · [First empty restore](../../../../evidence/v08/novice-refinement-351/restore1v5-full-transfer-comparison.json) · [Second empty restore](../../../../evidence/v08/novice-refinement-351/restore2-full-transfer-comparison.json).

## Visual and full-content checks

Two compositions used the same original records at 1440, 390 and 320 pixels. The two text-200% methods covered detail and intake at all three widths, with complete long text and no horizontal overflow. Native Chrome 200% was also operated through the browser's real zoom API. The final candidate retains the exact stylesheet exercised in those measurements.

All 15 restored work orders were read through the actual interface, including complete customer, contact, collection, customer notes and per-roll requirements. All visible original photographs decoded. The newly added offline file was downloaded again after the second restore and matched its original bytes.

[Compositions](../../../../evidence/v08/novice-refinement-351/final-two-compositions.json) · [Text 200%](../../../../evidence/v08/novice-refinement-351/text200-matrix-summary351.json) · [Native Chrome zoom](../../../../evidence/v08/novice-refinement-351/native-browser-zoom200.json) · [Complete UI readback](../../../../evidence/v08/novice-refinement-351/final-restore2-complete-ui-readback-verified.json) · [Every original value and file](../../../../evidence/v08/novice-refinement-351/complete-original-preservation.json).

## Retained failures and reproduction

The v1–v4 application sources remain under `iterations/`. The initial layout failure, incoming-file race, modal scroll lock, acknowledgement race and mutable history snapshot all retain their original outputs. The first full-content harness also expected the current stage 待交付 inside its action label; the actual next action is 標記交付. That first assessment is retained, and the corrected readback checks both the visible stage and action.

The browser operations are retained as runnable scripts beside this report, and complete action/result logs are in the evidence directory. The standalone package includes the full source, local server, complete original input, final native workspace and the exact design Skill used to build it. Formal Atlas and Kanso installations were not modified. Fresh independent scores belong to the subsequent review of this exact candidate.
