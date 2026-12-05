# A13 / P8 / G7 — builder handoff

**Candidates frozen on 2026-12-05 at 15:47:30 UTC. Ready for an independent UI review.** This document records implementation decisions and observed behavior. The sealed review23 verdict and scores remain unchanged; this follow-up assigns no score.

## Open the candidates

| Product | Candidate preview | Source |
|---|---|---|
| A — coffee journal | http://127.0.0.1:5840/studies/current-input/new-product/refinement-13/app/ | `docs/studies/current-input/new-product/refinement-13/app/` |
| P — pottery classes | http://127.0.0.1:5840/studies/plain-brief-pottery/refinement-8/app/ | `docs/studies/plain-brief-pottery/refinement-8/app/` |
| G — equipment loans | http://127.0.0.1:5840/studies/plain-brief-gear/refinement-7/app/ | `docs/studies/plain-brief-gear/refinement-7/app/` |

Root owns H25, canonical A integration, public entry links and publication. A12/P7/G6, the sealed review23 package, canonical coffee app, home/demo, skill files and root source/state/index were left intact. No stage or commit was performed.

## Decisions and measured changes

The inherited visual language remains the reference for this scoped work: A's serif journal, forest selection and coffee drawing; P's clay palette, dated list and studio roster; G's camera mark, green actions and lending ledger. The current skill and relevant chapters were read after the review23 seal. Exact exposure snapshots and timestamps are in the evidence directory.

### A: read the tasting, write the actual recipe

Long tasting text previously moved behind the entire recipe once it exceeded 100 characters. The journal now keeps tasting paragraphs before the recipe. The same original two paragraphs occupy **y=386.80–572.03** instead of **y=724.31–909.55** at 1440×900, with the same 185.23px text height.

The writing dialog now pairs recipe and tasting on desktop. Actual quantities, grind and brewing steps are visible; provenance stays in the existing optional disclosure, now named for bean information. Phone entry follows the same fields in a single scroll. The four recipe measures use balanced paired columns. The original recipe, notes, title and ID remain intact.

The empty journal has one illustration and invitation. The previous empty list and empty detail messages competed across two panes. Search and filters appear when records exist; the header's new/import entries remain available.

The tradeoff is explicit: a long journal entry puts the rebrew controls below its tasting paragraphs, and phone recipe entry precedes tasting. The existing completion footer remains reachable on a 390×420 view, including true 2× text.

**Matched evidence:** `a-before-active-desktop.jpg`, `a-after-active-desktop.jpg`, `a-before-active-phone.jpg`, `a-after-active-phone.jpg`, `a-before-editor.jpg`, `a-final-editor-matched.jpg`, `a-before-empty-desktop.jpg`, `a-empty-1440x900-normal.jpg`.

### P: give roster space to present information

A roster with no phone values omits that empty column. With the original two enrolled people at 1440×900, **268.53px of empty phone-column width is reclaimed**. The name column grows from **231.50px to 351.88px**; notes grow from **335.33px to 445.48px**. A populated phone column still appears, demonstrated by the newly authored class.

Names and full notes remain readable in the row. This is a deliberate information tradeoff: the original row height was 58px with a collapsed preview; the candidate's complete two-paragraph note makes it 134px. The two original enrolled people still fit on the desktop working surface. Phone notes continue vertically.

The row action area now contains **Edit** and **Cancel**, while the course's existing menu is labelled **Settings**. Cancellation becomes one visible activation instead of opening a generic Management menu and choosing Cancel. Undo preserves the original immediate-recovery behavior. No separate action band was added.

The course dialog uses the studio's clay edge and title face. A multiline course-name field lets the actual long name wrap without changing its native field, draft or export contract.

**Matched evidence:** `p-before-active-desktop.jpg`, `p-after-active-desktop.jpg`, `p-before-active-phone.jpg`, `p-after-active-phone.jpg`, `p-before-editor.jpg`, `p-after-editor.jpg`. The populated phone column and full/waiting class are in `p-full-and-waiting-offline.jpg`.

### G: make the returned set explicit and keep recovery

Equipment now leads the ledger's type hierarchy; the borrower has a quieter role and an explicit Detail cue at the existing entry. The yellow camera material carries into the working record. The return dialog gives the full borrower name its available width, and returned-item names wrap.

For multiple remaining items, the return form starts with no selection. **All / Clear** shares the existing legend. A single remaining item retains the immediate one-item path. This favors explicit partial receipt; returning an entire multi-item loan adds one All activation. In the matched partial-loan fixture, two items remain, so one check replaces one deselection. The original three-item partial-return deduction and its raw probes remain in review23.

Partial-return feedback is now **44px high instead of 98px** at 390×844. The result and Undo stay together without repeating the long borrower and remaining counts.

An adjacent real operation exposed another issue: **return → download → Undo** lost the visible Undo target because export replaced the feedback message. The failed operation is retained. The export success message now keeps the current Undo action when one exists; the data model and export payload are unchanged. The corrected operation completed, including actual download and restoration to the original partial state. The export feedback and Undo were inspected at all five viewports with normal and true 2× text; the final short-view Undo was clicked successfully.

**Matched evidence:** `g-before-active-desktop.jpg`, `g-after-active-desktop.jpg`, `g-before-feedback-phone.jpg`, `g-after-feedback-phone.jpg`, `g-before-return-phone.jpg`, `g-final-return-matched.jpg`. Recovery evidence: `g-export-replaced-undo-observation.jpg`, `g-corrected-export-retains-undo.jpg`, `g-corrected-export-undo-restored.jpg`, `g-export-feedback-390x420-2x.jpg`.

## Completed work and continuity

All authoring used visible controls and pointer/keyboard events. All imports used the visible import entry and native file chooser. No app storage was written by the test harness. Font-only DOM changes were used for the requested text-enlargement measurements.

### Coffee journal

Created a second coffee with a new long CJK/English name, three recipe paragraphs, three tasting paragraphs, and actual quantities. Paused the draft, reloaded, resumed, saved offline, reloaded offline, found the note by search, archived it and used Undo. Downloaded the native backup. A fresh context imported that exact download, displayed both original and new notes, and downloaded the result again.

The original record `cup-1796481561480-ua3vd` remains exactly equal to its original exported object. The added record is `cup-1796484806380-1va4y`. Its recipe and tasting text exactly match the saved-before-use inputs. Both native note arrays match after the fresh-context roundtrip.

### Pottery classes

Created a new one-place class with a long title, 14:00–16:00 time and two substantial course-note paragraphs. Paused and reloaded its draft, then created the class offline. Enrolled one person with a phone number, added another to the waiting list, cancelled and undid the cancellation, then cancelled and promoted the waiting person. Reloaded offline and downloaded the native backup.

A fresh context visibly imported that exact file, opened the original course and the new course, displayed the new full course notes, and downloaded the result. The complete class arrays match.

Original course `cmxaivotb0` and its original people `pmxaiw0q90`, `pmxaiw13o1`, `pmxaiwngq2` remain exactly equal to their original exported objects. New class `cmxakqj610` contains the authored cancelled participant `pmxakqjij0` and promoted participant `pmxakqjs91`; both complete notes remain exact.

### Equipment loans

Imported the original partial-return backup. Operated partial return and Undo repeatedly in the changed form. Authored two additional loan-note paragraphs, paused/reloaded the draft, saved the edit offline and downloaded it. Restored the original note through the visible editor. Completed the remaining return and downloaded the full-return state. After the feedback fix, completed the actual return → download → Undo path and restored the original partial state.

Five exact G source downloads were each imported in a separate fresh context: edited note, preserved original partial loan, full return before the recovery fix, verified full return, and the export/Undo matrix output. Each context opened loan history and the full loan note, then downloaded the imported data. Every native data object matches its source.

The preserved final G data equals the original partial backup in full. Gear IDs `gear-mxaize0o-3vjzv`, `gear-mxaizook-ph9sq`, `gear-mxaizowi-0o3ih`, loan ID `loan-mxaizxu4-00eze`, item relationships and original text remain intact. The separate edited-note download contains the complete original note followed by the exact authored addition.

## Verification evidence

The viewport matrix was 1440×900, 1024×768, 390×844, 320×568 and 390×420. It covered the changed working surfaces and forms, plus A's empty state and G's export feedback.

Text enlargement was independent of page zoom. Every current HTMLElement, including html, was sampled before applying changes. Each element received precisely twice its own computed font size and numeric line height. Previous measurement overrides were restored before another sample, and replacement nodes after renders were re-sampled. **88 recorded samples have maximum font and numeric-line errors of 0.** The raw element values are retained.

The last paragraphs and actual completion controls were operated in short views. A and P textareas received real clicks and keystrokes at their final text; G's agreement was scrolled with the pointer wheel before the actual return action. Geometry records distinguish clipped bounds and sampled pointer reachability. Screenshots carry the visual evidence.

The 25 recorded rendered audits returned zero findings. Six final JavaScript syntax checks, including each candidate's app and service worker, exited 0. These checks accompany the operated workflows and screenshots. Root owns the repository-wide publication gate.

Useful result files:

- `evidence/v08/ordinary-cold-23-followup/before-after-metrics.json`
- `evidence/v08/ordinary-cold-23-followup/preservation-results.json`
- `evidence/v08/ordinary-cold-23-followup/a-p-roundtrip-results.json`
- `evidence/v08/ordinary-cold-23-followup/g-roundtrip-results.json`
- `evidence/v08/ordinary-cold-23-followup/a-matrix-results.json`
- `evidence/v08/ordinary-cold-23-followup/p-verified-editor-matrix-results.json`
- `evidence/v08/ordinary-cold-23-followup/g-final-matrix-results.json`
- `evidence/v08/ordinary-cold-23-followup/a-empty-matrix-results.json`
- `evidence/v08/ordinary-cold-23-followup/g-export-feedback-matrix-results.json`
- `evidence/v08/ordinary-cold-23-followup/text-enlargement-summary.json`
- `evidence/v08/ordinary-cold-23-followup/audit-summary.json`

## Retained failed probes and attribution

The raw commands, trusted events and results are retained in JSONL files. No failure was erased.

1. An A baseline command referred to the input's nonexistent `bean` property; the saved input uses `name`. Import had completed. The corrected visible selection produced the matched baseline.
2. A P geometry probe selected a table header row instead of a body row. The corrected body-row measurement produced the reported widths.
3. Five P editor probes used an exact accessible-label match that did not resolve the populated textarea. The field was visibly present. The corrected visible placeholder route completed every normal and 2× form operation. The first probes remain in `p-matrix-results.json`; corrected results are separate.
4. An early immediate G dialog screenshot captured a transition. Later captures wait for settled fonts and rendering; the original screenshot remains available and the final matched capture is explicitly named.
5. G's return → download → Undo probe exposed the actual lost recovery control described above. The original output and download were preserved; the corrected native path and fresh imports passed.
6. Brief ll1 UNAVAILABLE responses were recovered by observing the same task/process and reusing request IDs. The browser was not restarted to manufacture a new state.

## Handoff decisions

Keep A's tasting-first reading order and visible recipe inputs; inspect its rebrew tradeoff during the independent task. Keep P's adaptive phone column and direct row actions; assess the full-note row height as a composition choice. Keep G's explicit returned set, contextual Detail cue and Undo-preserving export feedback; assess the All activation cost for complete multi-item returns.

The primary fresh-review fixtures are the actual files `a-followup-aftertaste-2026-12-05.json`, `p-followup-土間-課程資料-2026-12-05.json`, and `g-followup-preserved-jieguang-backup-2026-12-05.json` in the follow-up evidence downloads directory. All source and roundtrip files are included in the public manifest.

Source patches are `source-patches/A.patch`, `source-patches/P.patch` and `source-patches/G.patch`. They are ordinary textual diffs against A12/P7/G6. The freeze record names the exact candidates and time.

## Runtime closure

Task `b4197c84a8b245b7b216187e2b608758` used its own Node Playwright worker `fabeca7705bf4460a47d34d3ba22e042` (PID 503704). All **15 contexts and 16 pages** were closed normally. The browser reported disconnected, the worker exited **0**, and output was drained. The controlled-close and lifecycle records are public; private profiles, downloads cache and credentials are excluded from the manifest. Shared services were not stopped.
