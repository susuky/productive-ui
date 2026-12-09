# First failures retained

This log accompanies the sealed product verdict. Full command inputs and browser responses remain in evidence/v08/atlas-cold-422/controller-transcript.jsonl and browser-results.jsonl. Original input and successful native outputs are retained without reduced fixtures.

| First observation | Retained record | Interpretation and subsequent action |
| --- | --- | --- |
| Initial managed exec with absolute path/cwd was rejected before launch | WebCodex job c249e6779b274e61a73c074071840e92 | Harness argument rejection. Relative workspace argv created the sole controller cf061eca5f81407886e097ed0c4ce193. No candidate process ran in the rejected call. |
| Today text matched both a link and another element | browser-results `full-first` | Locator ambiguity. Selected the observed Today link; no product mutation was repeated. |
| First whole-block note Undo assertion was false | `notes-interrupt`, `notes-resume` | Original length 969, typed length 1064, one Undo length 972 with trailing newline/newline/N. Redo returned all 1064 characters. Native typing groups differ from the initial whole-block expectation. Numeric Undo/Redo passed independently on desktop and phone. |
| Reading the native file as plain UTF-8 raised UnicodeDecodeError | controller `native-inventory-navigation` | The actual native bundle is binary. Its public header was read for inventory; no application implementation was inspected. |
| Month was queried as a button | `journal-month-originals` | The rendered period control is a select labelled Journal view. The observed select option completed the same period change. |
| The first attachment loop queried six dialogs before their contents loaded | `all-original-downloads`, original-2-dialog.png through original-7-dialog.png | Only the first original had been downloaded. Each remaining dialog was reopened and awaited its actual Download original control, then all seven original files were downloaded successfully. |
| More text matched a navigation label and an option | `all-sleep-search` | The observed More periods select was used to choose All. |
| The first complete-export observation waited for a download event for 45 seconds | `complete-export`, 32-export-first-failure.png | The product uses a native operating-system save picker. The complete flow was repeated in isolated headed X422, using the actual picker. Complete backup saved appeared; 40-complete-primary.atlas was created and successfully restored into a fresh receiving account. This is an observation-method mismatch, not a product export failure. |
| First receiver health/plan reads returned the preceding loading view | `receiver-preservation-ui`, 39-receiving-health.png, 40-receiving-plans.png | The first reads were retained. Subsequent observations waited for the actual destination controls; 42–44 show the loaded health history and plans. |
| Desktop Journal input is 32.6875 px wide | `health-sleep`, `all-sleep-select-search`, 18-journal.png, 25-search-top.png | Product finding P2. Real search succeeds but its query is unreadable. Remains unresolved in the reviewed candidate. |
| Narrow Journal first result starts around y=353 at 390 × 844 | 26-narrow-journal.png | Product finding P2. A separate Clear search row repeats the field's existing clear control and consumes reading space. Remains unresolved in the reviewed candidate. |

A missing screenshot response after an earlier selector failure was also preserved in its WebCodex task job. Later screenshots use the actual completed state; failed responses were not presented as product evidence.
