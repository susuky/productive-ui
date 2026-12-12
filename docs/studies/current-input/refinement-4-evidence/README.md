# Refinement 4 — three ordinary-language product studies

This feedback-informed build follows the completed independent review in [ordinary-final-cold-13](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-final-cold-13/final-review.md). That review was frozen at **2026-12-05 03:03:00 UTC**, with A **88**, B **90**, and C **90**. The reviewer then changed roles to implement the requested repairs. Those scores and review files remain unchanged.

## Delivered products

- [A — Aftertaste / 回甘](../new-product/refinement-4/app/)
- [B — Release queue](../existing-product/refinement-4/app/)
- [C — MEND](../continuation/refinement-4/app/)

Each app was copied from its refinement-3 directory. Original delivery, R3, entered-work fixtures, and review13 evidence remain available. Storage keys and saved data structures are retained.

## Changes and measured results

Measurements use actual Chrome rendering, the same entered records, and the same viewport. Text enlargement doubles computed font size and line height without changing viewport or device scale. Screenshots wait for entry transitions to settle.

| Finding | R4 change | Observed result |
|---|---|---|
| A long title and illustration compete | Long names receive a smaller brewer illustration and a compact, balanced title treatment. | At 390×664, the test title decreases from about 121 px to 70 px high and retains the full text. |
| A recipe/repeat action is below a long tasting entry | The repeat button sits in the recipe heading. Longer tasting entries follow the recipe; their full content remains available. | The same repeat action moves from y=895.9 to y=402.2 and fits completely in the first phone view. |
| A unopened mobile item looks selected | Mobile selection follows the actual detail state; returning focus uses the last opened record. | Fresh phone entry has 0 active rows and 0 aria-current items; opening and return routes remain usable. |
| A export confirmation adds a full row | The existing data-menu control briefly displays the completion acknowledgement. | Export changes neither header height nor workspace y-position at 390 px. |
| A short enlarged editor loses working height | Remove the redundant caption and shorten visible footer labels while retaining full accessible action names. | At 390×400 / 200%, the scrolling field region grows from 201 to 239 px. All three footer actions fit on one line. |
| B phone export lacks a visible name | Keep CSV visible beside its icon; add a compact adjacent options menu. | CSV remains readable at 390 px; alternate export is keyboard operable. |
| B filtered list inherits a large detail frame | Give the list and detail their own content-sized surfaces. Put assignment label and control in a compact group. | With three blocked releases, the list frame decreases from 440.6 to 274 px; owner select width decreases from 527.7 to 260 px. |
| B enlarged title and ID wrap poorly | Reduce the detail title's base scale; keep the identifier unbroken. | At 390 px / 200%, the ID changes from two lines (72 px) to one (36 px); the selected title decreases from 210.6 to 120 px. |
| B status symbols are too similar | Use a check circle for Ready and a warning triangle for Blocked, alongside status text. | Both desktop and phone captures show distinct silhouettes. |
| B Retry is far from the failed owner | Align the failure message and Retry with the owner side of the row. | Retry's right edge aligns with the select at x=1391; R3's right edge was about x=364. |
| C long desktop notes expand the whole schedule | Reuse the existing Notes disclosure for a long desktop handover. The complete note and editor remain reachable. | The sixth session's bottom changes from 961.3 to 880.7 px in the 1440×900 entered-work state. |
| C small metadata and missing phone mark | Increase the small time/room metadata and restore a compact mark in the current header. | At 320 px the mark is visible; the header remains 65.5 px high and the page has no horizontal overflow. |
| C enlarged editor repeats identity and consumes height | Remove the repeated station kicker and compact the title treatment. | At 390×664 / 200%, the header decreases from 187.2 to 125 px, and the field region grows from 358.8 to 421 px. At 390×400 it decreases from 121.4 to 107 px. |

The first long-note A candidate retained the quote ahead of the recipe because its content threshold was too high for this CJK input. The final comparison in the extra replay uses the adjusted layout and the identical entered note. Earlier screenshots remain in screenshots/.

### Additional observed repair

An extra 390 px / 200% failure probe exposed a clipped owner name in B's compact detail assignment: the Retry button left too little width for the select. The [failed probe](screenshots/B-r4-pending-200-probe.png) is preserved. R4 now allows the select and Retry to wrap while keeping the label aligned. The final extra replay checks readable select width, the actual Retry, and persistence after reload.

## CSV compatibility decision

The original brief asks to preserve existing data **and operations**. The original delivered CSV exported the full eight-record list with these ordered columns:

id, title, service, owner, status

The frozen review downloaded that original file while Blocked was selected. R3's current action exports the visible set with a sixth notes column. Scope and schema affect a person's existing export workflow.

R4 therefore keeps both usable paths in the existing header:

| Action | Scope | Ordered columns |
|---|---|---|
| Export CSV / CSV | Current filtered view, matching R3's current action | id, title, service, owner, status, notes |
| Adjacent menu: All releases · original 5-column CSV | Entire stored release list | id, title, service, owner, status |

The original-format path retains the releases.csv filename and correctly escaped CSV fields. Both paths apply the same save-before-export workflow to the selected scope. A pending assignment outside the current filter is included when exporting all records. A failed write keeps the pending value and produces no download; successful Retry commits it before downloading.

Actual files in the final extra run include B-filtered.csv (3 rows / 6 columns), B-original-format.csv (8 rows / 5 columns), and B-original-retry.csv (8 rows / 5 columns, including the recovered off-filter assignment).

## Validation and evidence

- **59/59 existing checks passed**: [results](runs/20261205T032853Z/results.json). The previous replay's outcome assertions are retained. Its matched comparison is advanced from R2/R3 to R3/R4; the explicit R2 pending-assignment migration remains exercised.
- **36/36 added checks passed**: [results](extra-runs/20261205T032914Z/results.json). These cover the new findings, real legacy-format downloads, off-filter pending export recovery, the enlarged pending-owner repair, real R3→R4 entered work, keyboard notes disclosure, failure/retry/reload, and CSV/HTML note preservation.
- Changed app JavaScript passes node --check.
- Both final replays report no application page errors.
- [events.jsonl](events.jsonl) and [observations.jsonl](observations.jsonl) retain implementation actions, probes, observations, and the extra clipped-owner finding.
- [verification.json](verification.json) records the final source checks and run locations.

The two added data journeys use the reviewer's natural coffee record and long repair-café handover, supplied under fixtures/. A new coffee entry and an additional multiline quoted handover are saved through actual controls. Existing original examples, six repair sessions, eight releases, prior saved work, drafts, and Undo flows remain in the tested paths.

Useful matched screenshots:

- A: [R3 long phone](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/extra-runs/20261205T032914Z/screens/A-r3-long-phone.png), [R4 long phone](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/extra-runs/20261205T032914Z/screens/A-r4-long-phone.png), [final desktop](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/screenshots/A-r4-long-desktop-final.png), [compact export feedback](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/extra-runs/20261205T032914Z/screens/A-r4-export-feedback.png).
- B: [R3 filtered detail](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/screenshots/B-r3-blocked-desktop.png), [R4 filtered detail](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/screenshots/B-r4-blocked-desktop.png), [R3 failure](extra-runs/20261205T032914Z/screens/B-r3-assignment-failure.png), [R4 failure](extra-runs/20261205T032914Z/screens/B-r4-assignment-failure.png), [enlarged pending assignment](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/extra-runs/20261205T032914Z/screens/B-r4-pending-200.png).
- C: [R3 long handover](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/screenshots/C-r3-long-desktop.png), [R4 long handover](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/screenshots/C-r4-long-desktop.png), [R3 200% editor](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/screenshots/C-r3-editor-phone-200.png), [R4 200% editor](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/screenshots/C-r4-editor-phone-200.png), [complete expanded note](https://github.com/susuky/productive-ui/blob/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence/extra-runs/20261205T032914Z/screens/C-r4-long-note-open.png).

### Replay

With the repository's docs server running on port 5840:

~~~sh
/home/nvidia/miniforge3/bin/python docs/studies/current-input/refinement-4-evidence/replay.py
/home/nvidia/miniforge3/bin/python docs/studies/current-input/refinement-4-evidence/extra-cases.py
~~~

Both scripts use Playwright's Chrome channel and create a new timestamped run directory. They keep their actual screenshots, downloads, script copy, and result ledger. The first 59-check run and first 34-check extra run retain their scripts, results and downloads here.

## Publication and review boundary

These are repairs informed by review13. The original plain-language first deliveries retain their own directories and run records. The [refinement 5 study](../refinement-5-evidence/README.md) follows the next cold review.

The frozen review's phase2 skill reading predates the parent's later shipping-skill update. R4 changes are in the three refinement-4/app directories and this evidence directory. Root handles the public entry points and metadata publication. The implementation worker's completion is recorded in verification.json and events.jsonl.

[Original screenshots](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/docs/studies/current-input/refinement-4-evidence) follow the paths recorded in this study.
