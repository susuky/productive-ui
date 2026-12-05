# Equipment refinement 1

## Result and operated validation

The secondary equipment name is now 16 px. Due dates are 16 px with stronger weight; borrowing dates, item state, history dates and year text are 14 px. Identification notes in the return form are 14 px with a 1.6 line height. Layout and data handling are unchanged.

Both revisions visibly imported cold17’s actual G1-after-work-export.json, containing the original entered work plus the same long tripod and loan. Matched 1440×1000, 390×844 and 320×700 screenshots were captured and visually compared. The exact due date and long second item are easier to read. History shows the per-item returns and original long notes.

The actual downloaded pre-action export data equals the input data. At 390×480, responsive rendering settled, every computed font was snapshotted, then each element was doubled independently. The long return form allowed unchecking the tripod, keyboard confirmation of “確認歸還 1 件”, and displayed “還有 1 件借出中”. Undo, reload and another actual download restored the input data exactly, including all original gear, loans, notes and dates.

Raw evidence: evidence/v08/ordinary-repairs-17/. Key files: G-cont/G-ref1-desktop-matched.png, G-cont/G-ref1-list-390.png, G-cont/G-ref1-list-320.png, G-ref1-return-2x-short.png, G-ref1-return-2x-selected-one.png, G-ref1-history-390.png, G-ref1-history-320.png, G-ref1-continuity-and-type.json, commands.jsonl, failed-probes.jsonl. A guessed “匯出備份” label failed; the visible menu’s “下載備份” control was used successfully.

## Scope

A new copy of docs/studies/plain-brief-gear/continuation/app. Only app/styles.css changed. Storage, records, JavaScript, manifest and service-worker behavior are preserved. Private browser contexts were used; the shared server and normal user data were not modified. No browser page errors were observed. The repair author assigns no replacement score; the frozen cold17 scores remain unchanged.
