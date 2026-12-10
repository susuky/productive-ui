# Cue Desk 423 — targeted roster refinement

Status: implementation and operated handoff complete; source frozen at 2026-12-09 23:40 UTC.

Author task: `6a93092a4fdb493ab3b00a8908fdef22`

## Delivered result

The desktop roster now gives complete show names enough width, uses a compact date column on wide screens, and brings the imported selection into view. At narrower desktop widths, the date moves above the title so the title can use the entire row. Returning from a show on a phone restores focus and visibility to that show. Ordinary task editing preserves a manually scrolled roster.

The final native workspace contains **10 shows, 34 tasks, 139 history records and 3 original drafts**. A genuinely empty touch browser context imported the complete intermediate workspace, exported an identical native roundtrip, resumed the full added draft, saved continued work, reloaded it unchanged, and produced the final native file and text handoff.

The earlier PRODUCT411 verdict of **8.73/10** and Skill416 adoption verdict of **8.70/10** remain immutable. This is an author implementation report; no new product score is assigned.

## Deliverables

- Complete six-file application: [candidate/index.html](candidate/index.html), [app.js](candidate/app.js), [style.css](candidate/style.css), [sw.js](candidate/sw.js), [font](candidate/fonts/manrope-latin.woff2), [font license](candidate/fonts/Manrope-OFL.txt).
- Neutral reviewer entry: [REVIEWER-START.md](REVIEWER-START.md).
- Complete final native workspace: [22-touch-continued-complete-native-final.json](../../../../evidence/v08/actual-refinement-423/downloads/22-touch-continued-complete-native-final.json).
- Complete text handoff: [23-complete-handoff.md](../../../../evidence/v08/actual-refinement-423/downloads/23-complete-handoff.md).
- Original complete input retained verbatim: [00-original-complete418.json](../../../../evidence/v08/actual-refinement-423/downloads/00-original-complete418.json).
- Exact receiver roundtrip: [20-receiver-roundtrip-complete-native.json](../../../../evidence/v08/actual-refinement-423/downloads/20-receiver-roundtrip-complete-native.json).

The source includes its required 25,320-byte font and license. All six application files total 111,431 bytes and run as a static app without a build step.

## Composition decision

The complete 418 native input was used in both source versions. Browser locale was zh-TW, timezone Asia/Taipei, and local calendar date 2026-12-10. The selected imported show was the past-night performance, ordered last in the ten-show roster.

| Concern | Source 411 | Final 423 |
|---|---|---|
| Roster width at 1440 × 900 | 228px | 360px |
| Show titles wrapping at 1440 | Five titles occupy two lines | All ten titles occupy one line |
| Wide-screen roster | Rows roughly 110–135px high; selected last show below the visible region | Rows 69.34px high; all ten complete show rows fit |
| Roster width at 1024 × 768 | 228px | 288px |
| Show titles wrapping at 1024 | Five titles occupy two lines | All ten titles occupy one line |
| Selected show after import | Initially below the visible roster | Revealed within the roster |
| Main work width at 1440 | 1212px | 1080px |
| Main work width at 1024 | 796px | 736px |

The wide layout allocates 132px more width to the roster. That width lets each show retain its full name, date, weekday, start time, remaining-task count, lead and draft count. No title is truncated, abbreviated or replaced with a tooltip.

Two wider compositions were actually inspected with the same complete input. The stacked version occupied about 96.86px per row; the initial date-column version occupied 77.34px. The date column made better use of the wide roster. Tighter row spacing and readable 12px metadata reduced the final wide row to 69.34px, allowing all ten records to fit at 1440 × 900.

The first date-column candidate was weaker at 1024px: eight titles wrapped. The final 901–1100px rule uses the full row width for the title and places date, weekday and time in one line above it. All ten names now occupy one line. This adds about 14px to total roster content height compared with the rejected narrow date column, in exchange for much cleaner title scanning. The selected row remains visible in the independently scrolling roster.

### Complete-content comparisons

- [Before, matched top at 1440](../../../../evidence/v08/actual-refinement-423/screens/03-before-matched-top-1440.jpg).
- [Before, complete roster page](../../../../evidence/v08/actual-refinement-423/screens/05-before-complete-roster-page.jpg).
- [Wider stacked alternative](../../../../evidence/v08/actual-refinement-423/screens/06-after-wide-stacked-alternative-1440.jpg).
- [Final wide roster with all ten shows](../../../../evidence/v08/actual-refinement-423/screens/09-final-roster-desktop-1440.jpg).
- [Before at 1024](../../../../evidence/v08/actual-refinement-423/screens/10-before-narrow-desktop-1024.jpg).
- [Rejected narrow date-column state](../../../../evidence/v08/actual-refinement-423/screens/11-after-narrow-desktop-1024.jpg).
- [Final narrow roster with the exact original input](../../../../evidence/v08/actual-refinement-423/screens/16-final-narrow-complete-input-1024.jpg).

The original immediate-import captures remain present. They showed document movement caused by focusing the main work element. Matched comparison captures explicitly used the same document top; the final candidate also corrects the import focus behavior.

## Navigation and state behavior

The changes are concentrated in roster composition and navigation:

- A wider desktop roster with its own vertical scroll.
- A date column on wide desktop and a stacked row at 901–1100px.
- Selection revelation on initial render, import and intentional selection changes.
- Preservation of the roster's manual scroll position during ordinary re-renders.
- Return-to-show focus and visibility when leaving the editor view for the phone roster.
- Main-work focus after import with `preventScroll`, followed by an explicit document-top position.
- Masthead-height measurement for the available roster height.
- Release 423 asset/service-worker identifiers.

The native editing, draft, completion, history, reorder, cancellation, import and export implementations remain present. Their data model and full-content representations are retained.

| Operated action | Observed result |
|---|---|
| Search the complete string `NightFlight_20261209_Main.wav` | One show found; selecting it yields the matching cue |
| Open archived roster, then return | Empty archived state shown; active roster returns |
| Manually scroll the narrow roster to its top, open an existing cue, save without changes | Roster scroll remains exactly 0 → 0; show records remain unchanged |
| Return from the selected show at 390 × 400 | Focus returns to the same show ID; its row ends at y=392.44 inside the 400px viewport |
| Import the full original workspace at 1024 | Selected final show is visible; original shows and drafts match the complete input |

Detailed observations: [04-navigation-and-native-editing.json](../../../../evidence/v08/actual-refinement-423/04-navigation-and-native-editing.json) and [05-final-responsive-navigation.json](../../../../evidence/v08/actual-refinement-423/05-final-responsive-navigation.json).

## Long cue editing and actual continuation

The existing LX 41 note contained 979 characters. A 96-character handoff instruction was appended through the native text field, yielding 1,075 characters.

Desktop native Undo restored the exact original 979 characters, and Redo restored the exact 1,075-character edit. The same native Undo/Redo sequence was operated with the active editor resized to 390 × 400. The save control remained 44px high and inside the viewport, and the saved note matched the full intended content. All three inherited drafts retained their complete content and metadata.

The ordinary work continuation then:

1. Opened and read the full instructions for **前台名單與保留席核對**.
2. Completed that cue, used application Undo to restore pending state, and Redo to restore completed state.
3. Saved **散場交接｜字幕備份與後台封箱**, including its 312-character instructions, time, owners and work group.
4. Created and retained the full **接班回報｜散場檔案交付確認** draft.
5. Exported all shows, tasks, history, drafts, view and native recovery state.

Evidence includes [long native editor](../../../../evidence/v08/actual-refinement-423/screens/13-long-editor-native-redo-1024.jpg), [short active editor](../../../../evidence/v08/actual-refinement-423/screens/14-short-editor-390x400.jpg), [current cue instructions](../../../../evidence/v08/actual-refinement-423/screens/17-current-cue-complete-instructions.jpg) and [complete continuation record](../../../../evidence/v08/actual-refinement-423/06-complete-native-continuation.json).

## Empty receiver and final native work

A new browser context used a 390 × 400 viewport with touch enabled. Before import it had no stored native workspace and an empty new-show form.

The receiver imported the complete intermediate native file. The entire parsed native object matched the exporting workspace, including its view and recovery fields. Exporting it again produced an identical parsed object.

The receiver then opened the added handoff draft through its visible **續編** control. The title and all 169 original draft characters were present. A 108-character continuation was appended, then the 277-character task was saved through the touch-operated save control. Reloading preserved the entire native state exactly.

| Native stage | Shows | Tasks | History | Drafts |
|---|---:|---:|---:|---:|
| Original complete 418 input | 10 | 32 | 133 | 3 |
| Source handoff with added work and draft | 10 | 33 | 138 | 4 |
| Empty receiver roundtrip | 10 | 33 | 138 | 4 |
| Final receiver continuation | 10 | 34 | 139 | 3 |

Every original show and task ID remains. Original show fields, task fields and the 133-record history prefix were compared directly with the original native data. The intended existing-task changes are the LX 41 note append and the front-desk cue's completion state. The three original drafts remain exact. The six additional history entries correspond to the performed note save, completion/Undo/Redo, new task and receiver continuation.

The complete original native input remains separately retained, including its original view and recovery state.

Evidence: [empty touch receiver](../../../../evidence/v08/actual-refinement-423/screens/19-touch-empty-receiver.jpg), [continued touch editor](../../../../evidence/v08/actual-refinement-423/screens/21-touch-continued-handoff-editor.jpg), and [07-empty-receiver-and-final-native.json](../../../../evidence/v08/actual-refinement-423/07-empty-receiver-and-final-native.json).

## First observations and validation

All first failures and rejected states are preserved in [FIRST-FAILURES.json](../../../../evidence/v08/actual-refinement-423/FIRST-FAILURES.json) and the append-only [actions.ndjson](../../../../evidence/v08/actual-refinement-423/actions.ndjson).

Harness errors were resolved before interpreting product behavior: the initial VM dynamic-import error, a rejected tool argument, a PTY line-length framing error, and one image-path error produced no native mutations. Long steps were retained as source files and executed through short stdin wrappers in the same controller.

Strict geometry comparisons initially classified a row border displaced by 1/64px as not fully visible. The complete title, metadata and control were visible. Raw values were retained; this measurement was not counted as a content-clipping failure. The real narrow-title wrapping and import-focus movement were corrected and documented with their original evidence.

Validation results:

- `node --check candidate/app.js`: exit 0.
- `node --check candidate/sw.js`: exit 0.
- `node --check controller.mjs`: exit 0.
- `python3 scripts/check.py`: exit 1. The first full output contains broken links in the separate in-progress Skill429 package. No 423 path appears in that error output. Parent owns the completed-package integration correction and final root gate.

The first gate output is unchanged at [validation-project-check.log](../../../../evidence/v08/actual-refinement-423/validation-project-check.log). The complete validation record is [08-final-validation.json](../../../../evidence/v08/actual-refinement-423/08-final-validation.json). No repeated project gate was run in 423.

## Closure and scope

Browser and both HTTP servers closed at 2026-12-09 23:40:05 UTC. Stdin EOF was then accepted. The managed process was observed completed with exit code 0, cursor 35,976 equal to total output bytes, and `has_more=false`.

Ports 28600 and 28601 both reported `listening:false`. The browser ran headless; no X display was allocated. The own runtime directory was removed, with its setup record preserved in evidence. Root disk use at closure was 76.37%; the largest reported value during validation was 76.39%.

Receipts: [close-receipt.json](../../../../evidence/v08/actual-refinement-423/close-receipt.json), [managed-close-observation.json](../../../../evidence/v08/actual-refinement-423/managed-close-observation.json), and [09-finalization.json](../../../../evidence/v08/actual-refinement-423/09-finalization.json).

Source changes stayed inside the 423 candidate. Original 411 source, sealed 418 reviews, Skill416, other reviewers' artifacts and formal repositories were not edited. Root owns publication.
