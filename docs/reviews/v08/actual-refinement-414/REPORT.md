# Training Atlas 414 — actual refinement

414 makes the everyday training surface more deliberate and makes long-form Plan editing usable on a narrow, enlarged display. It was operated on the complete 412 continued workspace and independently reconstructed from the published baseline and source layers.

The final product awaits its own sealed cold review. The historical 412 score belongs to 408; the 417 visual comparison belongs to an earlier 414 candidate.

## What changed

The home page places the current training name, completion count and primary action beside four ordered exercise rows. Actual load and repetition counts carry the visual emphasis. Dumbbell weights keep the per-hand qualification with the corresponding value. On phones, the first exercise remains visible under the compact training summary.

Recent training occupies the existing log heading. Desktop uses Today/Recent tabs; phone uses one native selector. With prior work available, Recent presents the last three sessions, their actual dates and set counts. A redundant lower recent-training block was removed. Opening a session, returning, changing the selection and reloading were operated.

The entry and first empty day use a generated equipment photograph with retained provenance. The photograph, original catalogue images and fonts loaded in the independent portable build.

Plan editing uses a single dialog scroll owner. The long note grows with its content, native typing and Undo/Redo retain their behavior, and the footer remains reachable. Save is the primary action; existing secondary choices live in More. Escape closes that menu and returns focus without closing the Plan. The final note was typed, undone, redone, saved, reopened and read in full.

Journal now places its eight view choices in a native selector alongside the title. Search and Filters share their existing row. Date, latest-period and bookmark controls are available within that filter surface, with dates first. The period label focuses the actual date field. Saved periods, content search, a dated original session, all eight view selections, and Day/Range/Compare date focus were operated. English singular counts use 1 day / 1 session / 1 set.

For the actual workspace containing grip readings and no other health series, Health starts with the real 36.2/38.1 readings. Empty rings and placeholder charts no longer precede them. Existing destinations and sleep planning remain reachable. The condition retains the existing populated treatment when another health series exists. The original grip form was opened and closed without a value change. Schedule/Products labels in Supplements follow the active language.

## Same-input before and after

Both matched Plan/home comparisons imported the complete original input: 379 records, seven media entries and 13 drafts. The Plan comparison reads the same original 1,256-character note.

| Actual measurement | Reference 408 | Final 414 | Evidence |
| --- | ---: | ---: | --- |
| Plan scroll owner's usable client height, 320px / 200% text | 49px | 642px | [Full matched measurements](../../../../evidence/v08/actual-refinement-414/41-final-matched-plan-comparison.json) |
| Plan note width in that view | 191px | 281px | Same matched measurements |
| Nested vertical scroll owners around the note | 2 | 1 | Same matched measurements |
| First Journal exercise, ordinary 390px Day view | y605.58 | y453.41 | Evidence 11 and 32; final rebuilt Day frame 45 |
| Original grip readings, ordinary 390px Health | y1683.69 | y138 | Evidence 29 and 31 |

The first Plan measurement is client height. The reference outer bounding rectangle was 64px including its horizontal scrollbar; it is not substituted for the usable 49px.

| Matched home | Before | After |
| --- | --- | --- |
| Desktop 1440×900 | [Original](../../../../evidence/v08/actual-refinement-414/screens/44-before408-home1440.jpg) | [414](../../../../evidence/v08/actual-refinement-414/screens/44-after414-home1440.jpg) |
| Phone 390×844 | [Original](../../../../evidence/v08/actual-refinement-414/screens/44-before408-home390.jpg) | [414](../../../../evidence/v08/actual-refinement-414/screens/44-after414-home390.jpg) |
| Plan 320px, 200% text | [Original](../../../../evidence/v08/actual-refinement-414/screens/41-before408-plan320-text200-original.jpg) | [414](../../../../evidence/v08/actual-refinement-414/screens/41-portable414-plan320-text200-original.jpg) |

These are rendered application captures with full original work. The [independent portable asset observation](../../../../evidence/v08/actual-refinement-414/44-matched-home-and-assets.json) records the catalogue images at their actual 384×384 natural size.

## Continued native work

The original Plan draft contains 1,256 characters. Native continuation produced 1,355, followed by another saved version containing 1,442. Undo returned the complete earlier value and Redo returned the complete continuation. The saved final note reopened exactly.

At actual Chromium 200% zoom, the viewport was 320×450 with devicePixelRatio 2. The active Plan scroll owner was 308px tall. The selection remained 1,442/1,442 and the end caret stayed within the owner. [The complete reopened value and geometry](../../../../evidence/v08/actual-refinement-414/33-final-plan-reopened-and-enlarged.json) are retained separately from the direct 200% text measurement.

The complete native output is [42-complete-final.atlas](../../../../evidence/v08/actual-refinement-414/natives/42-complete-final.atlas), 678,579 bytes:

| Complete content | Original | Continued output |
| --- | ---: | ---: |
| Records | 379 | 383 |
| Media asset entries | 7 | 7 |
| Plan drafts | 3 | 2 |
| Session-note drafts | 10 | 10 |

[Every original and final native value](../../../../evidence/v08/actual-refinement-414/43-complete-native-values.json) was compared. No original record ID is missing. One original training block was intentionally changed by appending the saved fourth session; its prior sessions and full program note remain. Four added records are the new Plan, its two saved versions and the saved reading-period preference. Account ownership changed on import; the changed block also has its actual new revision and update time.

The two untouched Plan drafts and all ten session-note drafts retain their full content. The completed third Plan draft retains its original full text inside the saved continuation. All seven media entries retain their complete metadata, and their five distinct binary payloads compare byte-for-byte with the original. Reused image payloads account for the seven-entry/five-payload count. The comparison uses existing native data and direct byte equality.

## Build, operation and recovery

[Final portable preparation and build](../../../../evidence/v08/actual-refinement-414/35-portable-preparation-and-build.json) records:

- Selected application production build: exit 0.
- Independent portable production build: exit 0.
- Full portable TypeScript check: exit 0.

The independent reconstruction used the existing full baseline, complete catalogue, pinned npm installation and the [portable preparation script](prepare-portable.mjs). It launched with relative source/dist/state arguments, created an empty account, imported all original work through native UI, reopened the complete original Plan, rendered matched home/Plan frames and operated final Journal controls. [Reconstruction instructions](PORTABLE.md) contain the concrete commands.

The original controller exited 1 after an outdated file-chooser label left an event promise waiting. Its failed command is retained in actions.ndjson and the original process output. The resumed controller inspected and reused the existing saved profiles, restarted only its own runtime, selected the observed native file input and completed the same portable import. It did not replace the missing operation with a claimed pass.

Other first failures remain recorded: initial end-caret clipping, the grip-only empty-state condition, an assumed bookmark button that was actually a native selector, hidden desktop Supplements navigation, and duplicate Close labels. Changes and corrected operations follow those observations in the retained actions.

## Review boundary

[REVIEWER-START.md](REVIEWER-START.md) supplies the complete product and work to the next context-free reviewer. That reviewer retains its own criteria and first impressions before source inspection and seals its product verdict before seeing this report. The original 412/417 findings and scores remain unchanged.
