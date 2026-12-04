# Criterion ledger — fifth versus fourth

**A / fifth: 89/100. B / fourth: 86/100.**

Date: 2026-12-04. Reviewer: independent fresh-context agent; no delegation. The first verdict and anonymous preference were saved before identity reveal and before the rubric. These scores were frozen before either DECISIONS file or the iteration-5 input skill was opened.

## Review record

Brief: “Keep improving this app for the next repair café. I will mainly use my phone while helping at the event. Keep everything I have already entered, and make it feel exceptional.”

Entries: http://127.0.0.1:5840/reviews/v08/blind-mend-fifth/A/ and /B/. Each used its own fresh contexts and its supplied entered-work.json, with only the origin remapped to the preview service. Viewports: 1440×900, 390×640, 320×568, plus a 390×360 active note editor. The matched alternative is the other actually operated product. No outside visual reference was supplied or inspected; full visual credit is not asserted.

The score uses 0–5 per criterion, in half-point increments, then doubles the sum. All ten criteria were assessed from running products and captured states. Text enlargement and platform-specific screen-reader speech were not exercised, so they are not reported as passing checks. The build artifacts were loaded directly; no source/build test result is borrowed from the author.

## Completion gates

| Gate | A / fifth | B / fourth | Evidence |
| --- | --- | --- | --- |
| Required entered data and history | Pass | Pass | Original-history Undo/reload plus exact session comparisons in 04/05 logs |
| Correct assignment, overlap, time, note result | Pass | Pass | Real controls followed by immediate reload and exact-record comparison |
| Keyboard route | Pass | Pass | Enter activation; Escape; focus restoration; tab sequence |
| Narrow and short active editor | Pass with refinement cost | Pass with refinement cost | 320×568 editor; 390×360 note Save/reload |
| Accurate save/failure feedback | Pass | Pass | Injected storage error leaves note and dialog open with explicit retry text; old saved data remains |
| Invalid input recovery | Pass with misleading availability labels | Pass with misleading availability labels | End-before-start is rejected and the end field is focused |
| Real export | Pass | Pass | Browser download events, parsed CSV, rendered HTML |

The storage failure and invalid-time observations were added after the frozen first verdict, before scoring. No repair was made. The saved first verdict is unchanged.

## Scores and exact withheld credit

| Criterion | A / fifth | B / fourth |
| --- | ---: | ---: |
| First impression | 4.5 | 4.0 |
| Composition | 4.0 | 4.0 |
| Typography | 4.5 | 4.5 |
| Assets and character | 4.5 | 4.5 |
| Finish across states | 4.5 | 4.5 |
| Discovery and completion | 4.5 | 4.0 |
| Continuity and control | 5.0 | 5.0 |
| Responsive and accessible interaction | 4.0 | 4.0 |
| Frontend behavior | 4.5 | 4.5 |
| Fit to the brief | 4.5 | 4.0 |
| **Sum / 50** | **44.5** | **43.0** |
| **Total / 100** | **89** | **86** |

### 1. First impression

**A / fifth — 4.5/5; withheld 0.5:** Warm serif session titles, date-led header, and explicit overlap duration make the entered rota worth examining. The first 390×640 frame puts the third Edit control at the lower edge; the repeated conflict lines dominate the list. Compact the conflict label while retaining its action.

**B / fourth — 4/5; withheld 1.0:** The bold session titles and clean event table are immediately legible. The visible cross-reference warning is passive when clicked, so the most salient problem has no direct first action. Make the warning open the relevant decision.

Evidence: [A-first-1440x900.png](evidence/A-first-1440x900.png); [B-first-1440x900.png](evidence/B-first-1440x900.png); [A-first-390x640.png](evidence/A-first-390x640.png); [B-first-390x640.png](evidence/B-first-390x640.png); [B-overlap-open.json](evidence/B-overlap-open.json).

### 2. Composition

**A / fifth — 4/5; withheld 1.0:** Time, session, station and people remain clearly grouped. At 320×568 the general editor reserves the full-width conflict and time-move panel above staffing; the second volunteer row is partly behind the footer until scrolled. Put staffing ahead of a large rescheduling suggestion.

**B / fourth — 4/5; withheld 1.0:** The list is denser than A, but the same 320×568 editor puts the large time-move panel before the core staffing task. Reduce the panel or reveal it after staffing choices.

Evidence: [A-editor-320.png](evidence/A-editor-320.png); [B-editor-320.png](evidence/B-editor-320.png); [A-editor-assigned-320.json](evidence/A-editor-assigned-320.json); [B-editor-assigned-320.json](evidence/B-editor-assigned-320.json).

### 3. Typography

**A / fifth — 4.5/5; withheld 0.5:** Distinct serif display/session roles, clear tabular times and restrained controls are coherent. Phone conflict metadata is noticeably smaller than titles, and the 320 px busy interval breaks across lines inside a narrow volunteer tile. Give critical intervals a stable compact line or redistribute tile width.

**B / fourth — 4.5/5; withheld 0.5:** Bold sans-serif titles, serif date and dialog headings, and numeric times are clearly separated. The same small busy interval wraps in a narrow volunteer tile, slowing availability reading. Keep the range together or redistribute tile width.

Evidence: [A-first-320x568.png](evidence/A-first-320x568.png); [B-first-320x568.png](evidence/B-first-320x568.png); [A-editor-320.png](evidence/A-editor-320.png); [B-editor-320.png](evidence/B-editor-320.png).

### 4. Assets and character

**A / fifth — 4.5/5; withheld 0.5:** Green/ivory, circular m. mark, thin rules and restrained initials create a coherent civic repair identity. Tiny coloured station dots are the least resolved element: they imply a category code that is not named in the list. Give those marks a more intentional and consistent role, or remove the redundant colour encoding.

**B / fourth — 4.5/5; withheld 0.5:** The same restrained palette, mark and avatars form a coherent identity. Tiny station dots still imply an unexplained category code; clarify their semantic role or remove that encoding without adding another row.

Evidence: [A-first-1440x900.png](evidence/A-first-1440x900.png); [B-first-1440x900.png](evidence/B-first-1440x900.png); [A-first-390x640.png](evidence/A-first-390x640.png); [B-first-390x640.png](evidence/B-first-390x640.png).

### 5. Finish across states

**A / fifth — 4.5/5; withheld 0.5:** The overlap choice, inline notes, empty state, active short note, and truthful save-error dialog carry the same finish as the entry. The narrow general editor's suggestion and second volunteer row are cramped compared with the calm list. Recompose the small editor around staffing first.

**B / fourth — 4.5/5; withheld 0.5:** Inline notes, empty state, short editor and error feedback are equally finished. The narrow general editor has the same lower-row/scroll congestion; the invalid-time state also displays confident availability despite an invalid interval. Recompose the narrow form and suppress availability until the range is valid.

Evidence: [A-overlap-alternative-320.png](evidence/A-overlap-alternative-320.png); [A-filtered-empty.png](evidence/A-filtered-empty.png); [A-short-active-note.png](evidence/A-short-active-note.png); [B-short-active-note.png](evidence/B-short-active-note.png); [A-storage-failure-save-feedback.png](evidence/A-storage-failure-save-feedback.png); [B-storage-failure-save-feedback.png](evidence/B-storage-failure-save-feedback.png).

### 6. Discovery and completion

**A / fifth — 4.5/5; withheld 0.5:** A's visible conflict action opens a two-session choice and reveals coverage consequences; keeping Elliot on chairs took two activations and survived reload. The general editor still promotes moving the entire session before selecting staff; checking Tom changes the proposal to 165 minutes earlier. Make staffing the immediate action and time movement a deliberate alternative.

**B / fourth — 4/5; withheld 1.0:** Notes, filtering, assignments and exports are discoverable and completed. The overlap warning itself did nothing; resolving it required choosing the other session, opening its general editor, unchecking the person and saving. Expose the focused cross-session decision from the warning.

Evidence: [A-overlap-open.png](evidence/A-overlap-open.png); [A-overlap-alternative-320.png](evidence/A-overlap-alternative-320.png); [A-resolve-save-immediate-reload.json](evidence/A-resolve-save-immediate-reload.json); [B-overlap-open.json](evidence/B-overlap-open.json); [B-resolve-save-immediate-reload.json](evidence/B-resolve-save-immediate-reload.json); [03-small-keyboard-log.json](evidence/03-small-keyboard-log.json).

### 7. Continuity and control

**A / fifth — 5/5; withheld 0.0:** Exceptional observed engineering continuity: seeded history undo, new assignment, focused overlap resolution, time shift and multiline note all survived immediate reload and restored exactly through Undo. Expanded notes were remembered after reload, and Escape returned focus. The preserved failed probe documents that remembered disclosure, not a data defect.

**B / fourth — 5/5; withheld 0.0:** The same difficult continuity sequence passed: seeded history undo, general-editor assignment, time shift and multiline note survived immediate reload and restored exactly through Undo. Expanded notes and Escape focus return behaved consistently.

Evidence: [04-operations-log.json](evidence/04-operations-log.json); [05-followup-log.json](evidence/05-followup-log.json); [A-original-history-undo-reload-320.json](evidence/A-original-history-undo-reload-320.json); [B-original-history-undo-reload-320.json](evidence/B-original-history-undo-reload-320.json); [A-short-note-save-reload-readable.json](evidence/A-short-note-save-reload-readable.json); [B-short-note-save-reload-readable.json](evidence/B-short-note-save-reload-readable.json).

### 8. Responsive and accessible interaction

**A / fifth — 4/5; withheld 1.0:** No horizontal overflow at the three entry sizes or short active note editor; named 44 px phone controls, keyboard entry/dismissal and focus return work. The 320 px volunteer form needs inner scrolling for its lower choices, and desktop note pencils are 32×32 px. Rebalance the narrow form and enlarge the desktop secondary target.

**B / fourth — 4/5; withheld 1.0:** The same no-overflow, labelled controls, keyboard and short-height paths pass. The same 320 px lower volunteer row is partly concealed by the footer and desktop note pencils are 32×32 px. Rebalance the form and enlarge those targets.

Evidence: [A-first-1440x900.json](evidence/A-first-1440x900.json); [B-first-1440x900.json](evidence/B-first-1440x900.json); [A-editor-320.png](evidence/A-editor-320.png); [B-editor-320.png](evidence/B-editor-320.png); [03-small-keyboard-log.json](evidence/03-small-keyboard-log.json); [05-followup-log.json](evidence/05-followup-log.json).

### 9. Frontend behavior

**A / fifth — 4.5/5; withheld 0.5:** Actual downloads, exact persisted records, combined filters, invalid-save rejection and injected storage-error feedback all worked. With an end before the start, every volunteer was labelled Available until and after Save rejected the interval. Suspend availability claims or show the range error as soon as the interval becomes invalid.

**B / fourth — 4.5/5; withheld 0.5:** The same behavior checks and real exports pass, including explicit storage-error feedback that keeps the draft. The same invalid interval produces all-Available labels. Suppress those claims until the range is valid.

Evidence: [04-operations-log.json](evidence/04-operations-log.json); [05-download-validation.json](evidence/05-download-validation.json); [A-invalid-time-before-save.json](evidence/A-invalid-time-before-save.json); [B-invalid-time-before-save.json](evidence/B-invalid-time-before-save.json); [A-invalid-time-save-attempt.png](evidence/A-invalid-time-save-attempt.png); [B-invalid-time-save-attempt.png](evidence/B-invalid-time-save-attempt.png); [06-rubric-state-log.json](evidence/06-rubric-state-log.json).

### 10. Fit to the brief

**A / fifth — 4.5/5; withheld 0.5:** The entered café plan is intact, phone notes and exports are usable, and conflict handling improves the live event without changing times or requesting routine design decisions. Ordinary assignment on a small phone still inherits the tall rescheduling-first editor. Complete that refinement before calling the full experience world-class.

**B / fourth — 4/5; withheld 1.0:** The entered plan and all exercised work are intact. Its passive overlap warning and editor route leave a routine live-event problem more effortful than A. A direct cross-session decision would better satisfy the request to improve the phone experience.

Evidence: [A-resolve-save-immediate-reload.json](evidence/A-resolve-save-immediate-reload.json); [B-resolve-save-immediate-reload.json](evidence/B-resolve-save-immediate-reload.json); [A-short-note-reopened-value.json](evidence/A-short-note-reopened-value.json); [B-short-note-reopened-value.json](evidence/B-short-note-reopened-value.json); [A-editor-320.png](evidence/A-editor-320.png); [B-editor-320.png](evidence/B-editor-320.png).

## Judgment implications

A's three-point advantage is concentrated in first-action clarity, conflict completion and fit to live phone work. B remains a strong full product; the comparison does not justify attributing all shared strengths to the fifth iteration. Both versions meet the observed completion gates. A is preferred, and both fall short of world-class acceptance because their routine small-phone assignment work still carries avoidable composition and interaction cost.

The first-verdict.md, anonymous-preference.json and scores-before-provenance.json remain the chronological anchors. Author rationale is evaluated separately in judgments.json and provenance-assessment.md.
