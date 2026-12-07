# Preserved failure ledger — Phase 1

All product deductions remain in the sealed [report](phase1-report.md). The ledger also preserves non-scored observations and reviewer/harness failures. A corrected attempt does not replace its predecessor.

## Product findings

| ID | Observed behavior | Deduction | Preserved evidence family |
|---|---|---:|---|
| F01 | Mobile empty state gives Devices/Coach a dedicated row before the main workout task | 1 | fresh-empty-stable normal screens |
| F02 | Numeric edit 75 → 77.5; one keyboard Undo → 7; Redo → 77.5 | 1.5 | middle-set-keyboard-values-reload.json |
| F03 | Exact common hyphenated supported-row query returned no match; custom entry displayed a normalized title | 1.5 | original native search/custom-creation events and snapshots |
| F04 | Summary movement order differs from routine block positions and actual detail order | 1 | history images, original-block-order-native-records.json |
| F05 | Fresh mobile 2× Reuse menu begins at x −143.28125; leading label content is outside the viewport; desktop media label overflows | 4 | reuse-menu matrix, fresh-mounted short-screen measurement |
| F06 | Empty desktop 2× date/title and Coach/history overlap; 320px hero yields 352px document width | 2 | fresh-empty-stable matrix |
| F07 | Mobile 2× navigation breaks ordinary labels across word fragments | 1 | populated-workout and calendar matrices |
| F08 | Mobile calendar controls occupy the initial short viewport ahead of scheduled sessions | 1 | populated-calendar normal and 2× matrices |
| F09 | English UI retains Chinese create, metadata, settings and offline text | 1 | native creation/settings/offline snapshots |

Total deductions: **14**. Final score: **86/100**. No critical or major blocked core task was observed. F05 is scored moderate because part of each click target remained visible; the demonstrated failure is material reading/selection friction.

## Additional retained product observations, zero extra deduction

1. Short 2× plan form: scrolling to Save clipped the upper edge of the heading in the screenshot. The native Save plan action remained visible and succeeded. The full form, native draft equality and saved plan are preserved.
2. Short enlarged note forms stack their footer actions and reduce writing context. A clear save route remains. This is captured in every viewport cell without a separate deduction.
3. The first media previews showed Pending sync. Later the global state was Synced. Online, offline and restored complete archives preserved exact original PNG/JPEG bytes and links.
4. The first complete-backup download was an older ready entry while a newly created backup was visibly Queued. The older 58-record file remains. Native Refresh backups then exposed the current 98-record archive, which supplied all full round-trip comparisons.
5. CSV visibly declares field differences and is labeled Strength Level CSV. Its complete raw losses are retained: names, notes, plans, attachment records, original identities and other metadata differ from the complete source. All 48 exported set rows returned byte-identically through native import/export. Full archival ownership uses the native .atlas route, which passed.
6. The history's three unlogged weekly slots remain calendar gaps. No native historical Skip operation was executed.
7. A narrow large-text set screenshot targeted a field before the final typography resnapshot changed scroll anchoring. It does not demonstrate that field's visible clipping. It remains in evidence and supplies no clipping deduction.
8. An early action-menu screenshot was taken during a fade. Stable later captures replaced it for contrast/layout judgment.

## Seven managed-driver exceptions

The complete original exception objects and tracebacks are retained in evidence/v08/atlas-cold-161/raw/all-driver-errors-preserved.json, and chronologically in driver-events.jsonl.

| Request | Observed failure | Resolution and attribution |
|---|---|---|
| record-session-one-sets | Locator.fill timed out after a broad weight-input selector included hidden one-rep-max fields | Inspected current DOM; selected actual set inputs with native aria labels; retained already completed first set and continued. Harness selector error. |
| finish-session-one-sets | Save changes locator detached/disappeared while state was automatically settled | Inspected actual recorded rows and continued with native explicit note save. Later pending numeric edit had a stable Save changes action and passed explicit save/reload. Harness timing error. |
| copy-lower-workout | More actions did not match the completed session's native action label | Read current controls; used Reuse and more actions. No successful copy was replayed. Harness label assumption. |
| create-lower-two-copy | input[type=text] did not match a default text input without the literal attribute | Inspected the dialog's fields; used the observed name field. Harness selector assumption. |
| plan-lower-add-first | Workout picker searchbox name did not match the plan picker name | Inspected plan dialog; used Search exercises. Harness label assumption. |
| week2-first-create | Selecting day value 8 failed | Read native options showing values 1–7 labeled December 14–20; continued the same pending draft with value 1. Harness option assumption. |
| coverage-typography-evidence-audit | Initial audit expected every matrix cell to have a size key | Read original file schemas; accepted viewport for earlier matrices and retained both audit attempts. Evidence-processing error. |

## Other evidence-processing corrections

- Initial empty matrix: the 390×480 2× screenshot showed a main-content remount after typography sampling. It is retained as request-003-empty-matrix.json and its original images. A fresh empty-account 8-cell matrix used explicit fresh snapshots and zero visible untagged elements, and is authoritative.
- Initial .atlas extraction: per-entry framing was omitted from the first read. The original archive was never modified. online-current-part-* preserves the incomplete read; online-current-framed-part-* correctly accounts for the native frame and consumes all 119703 bytes.
- CSV count: the first summary called 127 non-header JSONL lines records. The native bundle declares 78 records; the remaining lines are one batch and 48 import_row metadata entries. csv-roundtrip-line-count-correction.json retains the exact distinction, while the initial summary stays available.
- Numeric typography audit: all recorded original/actual numeric font and line-height pairs passed the final comparison. This measurement result did not erase the independently identified remount problem above.

## Connector pauses and unknown-result handling

A delayed CSV-preview call stayed on the original managed process. Later, write/read connector calls for csv-complete-raw-diff returned connection timeouts. A fresh read of the same process at cursor 212818 returned no new input or output. The same request ID cmd-csv-complete-raw-diff was then retried; its single delivered input produced request-106-csv-complete-raw-diff.json. No unknown import or export mutation was restarted under a new ID.

Queued connector jobs were followed by their original job IDs. The driver remained the single managed process 0bd3f937677b40e8b59eac2ccee6bec7 throughout.

## Final scope and cleanup

The final native comparison resumed an owned restored database copy solely to open November 24, December 1 and the previous-sets disclosure. It did not modify a workout. That owned native runtime copy was separately preserved as fresh-after-comparison, then its runtime and Chrome profile were removed.

All application source remained unchanged by the reviewer. All owned Chrome instances and servers were closed. All original screenshots, full native exports, original media, data envelopes and owned runtime data were preserved. The final managed process completion and drain are recorded in driver-completion.md.
