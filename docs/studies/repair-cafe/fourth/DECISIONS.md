# Mend — a rota for working at the café

## Delivered result

The dated Mend header leads directly into the real schedule. Existing notes still expand in place; a pencil beside the revealed note opens a focused handover editor. Time, workbench, volunteers, overlap warnings and the full scheduling editor remain available.

The entered six sessions, Elliot's assignment to the woodwork session, the clamp / 13:15 collection note, and the existing Undo history are preserved. The original localStorage key is unchanged. An existing saved rota takes precedence over the delivered fixture; a fresh origin starts with the supplied entered work.

## Working brief

**Person and goal:** an event helper using a phone to identify a session, read its handover and update it while helping at the next repair café.

**Useful first action:** find the session or volunteer, then read its notes.

**Completed result:** the correct handover or schedule edit is saved, survives reload, can be exported, and can be undone.

**Device:** primary phone widths 390px and 320px; desktop remains usable.

**Things that survive:** all session fields, volunteer filtering, multiple expanded notes, overlap filtering and suggestions, title/workbench/time/person editing, CSV/HTML/print, persistence and prior Undo history.

## Starting observation and visual direction

At 390 × 844, the original first session started at **282.09px**. A handover update from an already expanded note still passed through the full scheduling editor, its closed details group, and scrolling. The original forest green, warm paper, serif date and aligned time rail already belonged to a repair café; those qualities earned preservation.

The visual thesis was to make the rota the main object: a compact forest-green dated header followed by precise paper records, with useful fields and their actions kept together.

The external craft anchor was the official Things Today iPhone screenshot: [Things features](https://culturedcode.com/things/features/) and [the inspected image](https://static.culturedcode.com/things/videos/2017-05-18-website-videos/2-today-iphone.png). Its task hierarchy and close record/detail relationship informed the comparison. The saved reference is evidence/reference/things-today.png.

## Alternatives actually rendered

The same entered sessions were rendered at 390 × 844 in two development previews:

1. **Time rail with an inline note editor** — evidence/compositions/rail/.
2. **Full-width appointment tickets with a focused note sheet** — evidence/compositions/tickets/.

Their first note actions were operated, and normal-size screenshots plus a thumbnail comparison were inspected natively. The ticket representation added a repeated time/action line and reduced visible sessions. The rail's narrow inline textarea showed only part of the existing note comfortably.

The chosen result keeps the time rail, expands reading notes across the entire phone record, and places a dedicated note editor behind the adjacent pencil. This preserves multiple expanded notes and gives the editing field the first useful position in the active view.

## Actual changes and reasons

- **Combined the date with the existing masthead.** The first session now begins at **181.69px**, **100.41px earlier** on the matched 390 × 844 view. The venue and event time remain directly beneath the header.
- **Kept Undo reachable during phone scrolling.** The existing header is sticky; it holds the existing actions without adding another control row.
- **Added direct handover editing beside the note.** From an expanded note, one pencil activation opens its editable text, session title, time and workbench. The scheduling editor remains the route for schedule changes.
- **Preserved unfinished note text when closing the note editor.** Reopening restores the in-memory draft. Cancel explicitly discards it; saving updates the original session and Undo stack.
- **Kept feedback beside the operation.** A failed write retains the draft and displays retry guidance within the note editor. Save, Cancel and Close remain independently reachable at 320 × 568 and the 320 × 340 short-viewport stress state.
- **Preserved the entered fixture on a fresh origin.** The original baseline fallback had an unassigned woodwork session and its older note. The delivered fallback now contains the actual entered sessions and prior history, while an existing saved payload stays authoritative.
- **Repaired multiline HTML exports.** Shareable schedules retain note line breaks and use the same compact date hierarchy. CSV keeps quoted commas, quotation marks and multiline notes.
- **Recovered native time-input space at 320px.** Reduced internal padding and picker spacing so the complete AM/PM segment is readable at the original 16px field size.
- **Consolidated the stylesheet around the final structure.** Desktop keeps the aligned rota, phone keeps task facts together, and the full editor and focused editor share the same form and feedback treatment.

## Preserved attempts and observed failures

- evidence/baseline/ preserves the original source and matched screenshots.
- evidence/baseline/initial-observations.json preserves the first baseline harness result. Its false persistence result came from the harness reseeding storage on every navigation. capture-baseline-corrected.cjs seeds only an empty origin; the corrected baseline edit persisted.
- evidence/compositions/ preserves both material alternatives, their sources, screenshots and thumbnail comparison.
- evidence/candidate-v1/ preserves the first complete implementation.
- evidence/verification-v1/ preserves the first operational run, its script and actual downloads. Thirteen checks passed before the HTML export's collapsed newline was detected.
- evidence/verification-v2/ preserves the next passing run and the screenshots that exposed clipped native time text at 320px.
- evidence/verification-final/ contains the final source's full operational results and screenshots.
- evidence/IMPLEMENTATION-NOTES.md records the working observations and decisions as they developed.

## Verification performed

The command **node verify.cjs final** completed **21/21 check groups** using real headless Chrome and actual controls, storage writes, reloads and downloads.

The checks cover the supplied sessions and history; desktop/390px/320px layout; multiple expanded notes; focused note editing; current and prior Undo; overlap suggestions; volunteer reassignment and filtered-row recovery; filtered empty state; full title/workbench/note editing; reversed time validation; CSV; the actual downloaded HTML opened at 320px; print invocation and print layout; closing/reopening an unfinished note; actual storage-write failure and retry; 320px editor controls; precedence of pre-existing saved work; browser script errors; and the rendered-interface audit.

The installed audit script was run on seven default/active states. It reported **0 findings and 0 manual paint cases**. Page script errors: **0**.

The installed measurement script reports:

| Viewport | Fully visible session records | Horizontal overflow |
|---|---:|---:|
| 1440 × 1000 | 6 | 0px |
| 390 × 844 | 4 | 0px |
| 320 × 568 | 2 | 0px |

These are clipped-geometry and sampled pointer-reachability results from the provided measurement tool. The first-record position is a direct browser bounding-box measurement.

The command **node verify-delivery.cjs** completed three further checks on the delivered file URL: the entered work loads, a note edit persists through an offline file reload, and Undo restores the entered note. Its browser script error count is 0.

Native image inspection covered the baseline, both compositions, desktop and both phone widths, expanded notes, focused note editing, storage failure at normal and short height, the scheduling editor, and the actual shared HTML. The final 320px scheduling image shows complete native time values; the failure images show usable Save, Cancel and Close controls.

## Files and replay

- Product: index.html, assets/style.css, assets/app.js
- Entered fixture: entered-work.json
- Operational replay: node verify.cjs final
- File-delivery replay: node verify-delivery.cjs
- Operational results: verification.json
- Delivery results: evidence/file-delivery/verification.json
- Current screenshots: screenshots/
- Full attempt history: evidence/
- Actual timing and command record: run.json

Each replay creates and closes its own browser. The HTTP-based replay also creates and closes its own temporary loopback server.

## Visual judgment

The final rota retains Mend's recognisable material and type, brings four complete sessions into the 390px entry frame, and carries the same character into handover editing and shared schedules. The time rail wins the daily scanning task; the focused note editor wins the writing task.
