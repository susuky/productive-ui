# Kanso 335 — evidence index

## Start and final artifacts

- Neutral entry: REVIEWER-START.md
- Full report: REPORT.md
- Precise source difference: IMPLEMENTATION.patch
- Matched original captures: BEFORE-AFTER.md
- Incidents and original failures: INCIDENTS.md
- Cleanup and process drain: CLEANUP.md
- Final source/dist/tools/config archive: .artifacts/actual-refinement-335/frozen/kanso335-source-dist.tar.gz
- Primary native input: evidence/v08/actual-refinement-335/frozen-input/kanso-original-workspace.zip
- Continued complete native workspace: evidence/v08/actual-refinement-335/frozen-input/kanso328-complete-workspace.zip
- Original standalone files: evidence/v08/actual-refinement-335/frozen-input/originals/

## Original full-page baseline and semantics

- genuinely-empty-before-native-import.* records the private empty workspace before native import.
- before-baseline.json retains the entire original title/body, geometry and first full-page results.
- before-full-page-{1440,390,320}.axe.json retains every original full-page finding.
- after-full-page-{light,dark}-{1440,390,320}.axe.json contains whole-page audits.
- after-full-page-summary.json contains title/input counts, exact-body results and geometry.
- after-chrome-accessibility-tree.json is the actual complete Chrome AX tree.
- search-name-and-heading.json extracts the visible label, complete accessible name, heading and editable textbox.
- before-full-page-trace.zip and after-semantics-full-page-trace.zip contain actual UI actions and snapshots.

## Real work

- native-search-open-return.json contains complete original/returned bodies and observed focus.
- native-edit-save-reload.json contains the full 1521-character before value, full 1556-character saved/reloaded value, title edits, native Undo and Enter focus.
- native-mobile-search-return.json records actual touch selection and complete-body comparisons at390 and320.
- native-* screenshots/text/metrics retain each UI state.

## Enlargement and actual first failure

- text200-summary.json and text200-*.enlargement.json preserve the first incomplete collections.
- text200-stable-summary.json and text200-stable-*.enlargement.json preserve complete element-level two-mode measurements at all three widths.
- Every text200-*.axe.json is a full-page analysis.
- native-zoom200-chrome-settings.png and fixed-native-zoom200-chrome-settings.png show the actual Chrome 200% setting.
- native-zoom-first-search-failure.* preserves the first zero-width input failure.
- native-zoom200-summary.json and its PNG/axe records are the pre-repair observations.
- fixed-native-zoom200-summary.json records the repaired full workflow at160/195/720 CSS px.
- fixed-native-zoom200-*.axe.json contains the repaired native full-page analyses.
- final-main-summary.json and final-main-{1440,390}.axe.json are the final normal confirmations.

## Source, inherited native continuity, and packaging

- source-provenance.json lists exactly three changed source files and the unchanged data/CRDT/download/offline implementations.
- inherited328/ contains original selected328 full-page, native blank-restoration, cold-offline and build evidence.
- The complete sealed328 native download receipts, payloads, first failures and recovery remain in evidence/v08/actual-refinement-328/; their archives are referenced by the copied equality records.
- build-results.json, typecheck.log and build.log preserve the initial TypeScript/Vite results.
- dialog-build-result.json and dialog-build.log preserve the final owned CSS build.
- frozen-manifest.json lists the archive and complete input files, sizes and direct-byte input equality.
- metrics.json gathers the original measured values and links their source records.
- browser-environment.json records the actual browser version and final environment.
- events.jsonl preserves commands, failures, starts, trace boundaries and process exits.
- owned-process-shutdown.json and cleanup-final.json record termination and closed ports.
- controller-drain.json records normal controller EOF, exit and final cursor.

The complete evidence file inventory follows. Paths are relative to evidence/v08/actual-refinement-335/.


## Complete file inventory

| Evidence path | Bytes |
|---|---:|
| [after-chrome-accessibility-tree.json](../../../../evidence/v08/actual-refinement-335/after-chrome-accessibility-tree.json) | 336399 |
| [after-full-page-dark-1440.axe.json](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-1440.axe.json) | 861257 |
| [after-full-page-dark-1440.json](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-1440.json) | 429 |
| [after-full-page-dark-1440.png](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-1440.png) | 282778 |
| [after-full-page-dark-1440.txt](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-1440.txt) | 4673 |
| [after-full-page-dark-320.axe.json](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-320.axe.json) | 509130 |
| [after-full-page-dark-320.json](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-320.json) | 424 |
| [after-full-page-dark-320.png](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-320.png) | 78282 |
| [after-full-page-dark-320.txt](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-320.txt) | 4505 |
| [after-full-page-dark-390.axe.json](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-390.axe.json) | 511300 |
| [after-full-page-dark-390.json](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-390.json) | 424 |
| [after-full-page-dark-390.png](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-390.png) | 138457 |
| [after-full-page-dark-390.txt](../../../../evidence/v08/actual-refinement-335/after-full-page-dark-390.txt) | 4505 |
| [after-full-page-light-1440.axe.json](../../../../evidence/v08/actual-refinement-335/after-full-page-light-1440.axe.json) | 858200 |
| [after-full-page-light-1440.json](../../../../evidence/v08/actual-refinement-335/after-full-page-light-1440.json) | 429 |
| [after-full-page-light-1440.png](../../../../evidence/v08/actual-refinement-335/after-full-page-light-1440.png) | 276851 |
| [after-full-page-light-1440.txt](../../../../evidence/v08/actual-refinement-335/after-full-page-light-1440.txt) | 4673 |
| [after-full-page-light-320.axe.json](../../../../evidence/v08/actual-refinement-335/after-full-page-light-320.axe.json) | 509067 |
| [after-full-page-light-320.json](../../../../evidence/v08/actual-refinement-335/after-full-page-light-320.json) | 424 |
| [after-full-page-light-320.png](../../../../evidence/v08/actual-refinement-335/after-full-page-light-320.png) | 76420 |
| [after-full-page-light-320.txt](../../../../evidence/v08/actual-refinement-335/after-full-page-light-320.txt) | 4505 |
| [after-full-page-light-390.axe.json](../../../../evidence/v08/actual-refinement-335/after-full-page-light-390.axe.json) | 511237 |
| [after-full-page-light-390.json](../../../../evidence/v08/actual-refinement-335/after-full-page-light-390.json) | 424 |
| [after-full-page-light-390.png](../../../../evidence/v08/actual-refinement-335/after-full-page-light-390.png) | 135502 |
| [after-full-page-light-390.txt](../../../../evidence/v08/actual-refinement-335/after-full-page-light-390.txt) | 4505 |
| [after-full-page-summary.json](../../../../evidence/v08/actual-refinement-335/after-full-page-summary.json) | 2187 |
| [after-semantics-full-page-trace.zip](https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/after-semantics-full-page-trace.zip) | 212834319 |
| [before-baseline.json](../../../../evidence/v08/actual-refinement-335/before-baseline.json) | 6452 |
| [before-full-page-1440.axe.json](../../../../evidence/v08/actual-refinement-335/before-full-page-1440.axe.json) | 854715 |
| [before-full-page-1440.json](../../../../evidence/v08/actual-refinement-335/before-full-page-1440.json) | 429 |
| [before-full-page-1440.png](../../../../evidence/v08/actual-refinement-335/before-full-page-1440.png) | 276835 |
| [before-full-page-1440.txt](../../../../evidence/v08/actual-refinement-335/before-full-page-1440.txt) | 4673 |
| [before-full-page-320.axe.json](../../../../evidence/v08/actual-refinement-335/before-full-page-320.axe.json) | 522333 |
| [before-full-page-320.json](../../../../evidence/v08/actual-refinement-335/before-full-page-320.json) | 424 |
| [before-full-page-320.png](../../../../evidence/v08/actual-refinement-335/before-full-page-320.png) | 76420 |
| [before-full-page-320.txt](../../../../evidence/v08/actual-refinement-335/before-full-page-320.txt) | 4505 |
| [before-full-page-390.axe.json](../../../../evidence/v08/actual-refinement-335/before-full-page-390.axe.json) | 524501 |
| [before-full-page-390.json](../../../../evidence/v08/actual-refinement-335/before-full-page-390.json) | 424 |
| [before-full-page-390.png](../../../../evidence/v08/actual-refinement-335/before-full-page-390.png) | 135502 |
| [before-full-page-390.txt](../../../../evidence/v08/actual-refinement-335/before-full-page-390.txt) | 4505 |
| [before-full-page-trace.zip](../../../../evidence/v08/actual-refinement-335/before-full-page-trace.zip) | 5134462 |
| [browser-environment.json](../../../../evidence/v08/actual-refinement-335/browser-environment.json) | 804 |
| [build-results.json](../../../../evidence/v08/actual-refinement-335/build-results.json) | 917 |
| [build.log](../../../../evidence/v08/actual-refinement-335/build.log) | 132580 |
| [cleanup-final.json](../../../../evidence/v08/actual-refinement-335/cleanup-final.json) | 1868 |
| [controller-drain.json](../../../../evidence/v08/actual-refinement-335/controller-drain.json) | 319 |
| [dialog-build-result.json](../../../../evidence/v08/actual-refinement-335/dialog-build-result.json) | 444 |
| [dialog-build.log](../../../../evidence/v08/actual-refinement-335/dialog-build.log) | 132580 |
| [events.jsonl](../../../../evidence/v08/actual-refinement-335/events.jsonl) | 10901 |
| [final-main-1440.axe.json](../../../../evidence/v08/actual-refinement-335/final-main-1440.axe.json) | 864747 |
| [final-main-1440.json](../../../../evidence/v08/actual-refinement-335/final-main-1440.json) | 429 |
| [final-main-1440.png](../../../../evidence/v08/actual-refinement-335/final-main-1440.png) | 296423 |
| [final-main-1440.txt](../../../../evidence/v08/actual-refinement-335/final-main-1440.txt) | 4774 |
| [final-main-390.axe.json](../../../../evidence/v08/actual-refinement-335/final-main-390.axe.json) | 527660 |
| [final-main-390.json](../../../../evidence/v08/actual-refinement-335/final-main-390.json) | 424 |
| [final-main-390.png](../../../../evidence/v08/actual-refinement-335/final-main-390.png) | 146152 |
| [final-main-390.txt](../../../../evidence/v08/actual-refinement-335/final-main-390.txt) | 4620 |
| [final-main-summary.json](../../../../evidence/v08/actual-refinement-335/final-main-summary.json) | 390 |
| [final-search-1440.json](../../../../evidence/v08/actual-refinement-335/final-search-1440.json) | 429 |
| [final-search-1440.png](../../../../evidence/v08/actual-refinement-335/final-search-1440.png) | 351913 |
| [final-search-1440.txt](../../../../evidence/v08/actual-refinement-335/final-search-1440.txt) | 5061 |
| [final-search-390.json](../../../../evidence/v08/actual-refinement-335/final-search-390.json) | 424 |
| [final-search-390.png](../../../../evidence/v08/actual-refinement-335/final-search-390.png) | 163336 |
| [final-search-390.txt](../../../../evidence/v08/actual-refinement-335/final-search-390.txt) | 4857 |
| [fixed-native-zoom200-1440-returned.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-returned.json) | 426 |
| [fixed-native-zoom200-1440-returned.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-returned.png) | 194743 |
| [fixed-native-zoom200-1440-returned.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-returned.txt) | 4620 |
| [fixed-native-zoom200-1440-search-original.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-search-original.json) | 426 |
| [fixed-native-zoom200-1440-search-original.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-search-original.png) | 278893 |
| [fixed-native-zoom200-1440-search-original.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-search-original.txt) | 4733 |
| [fixed-native-zoom200-1440-search-reopened.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-search-reopened.json) | 426 |
| [fixed-native-zoom200-1440-search-reopened.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-search-reopened.png) | 291291 |
| [fixed-native-zoom200-1440-search-reopened.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-search-reopened.txt) | 4857 |
| [fixed-native-zoom200-1440-search-return.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-search-return.json) | 426 |
| [fixed-native-zoom200-1440-search-return.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-search-return.png) | 256161 |
| [fixed-native-zoom200-1440-search-return.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440-search-return.txt) | 3205 |
| [fixed-native-zoom200-1440.axe.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-1440.axe.json) | 530842 |
| [fixed-native-zoom200-320-returned.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-returned.json) | 423 |
| [fixed-native-zoom200-320-returned.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-returned.png) | 30140 |
| [fixed-native-zoom200-320-returned.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-returned.txt) | 4571 |
| [fixed-native-zoom200-320-search-original.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-search-original.json) | 423 |
| [fixed-native-zoom200-320-search-original.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-search-original.png) | 50650 |
| [fixed-native-zoom200-320-search-original.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-search-original.txt) | 4684 |
| [fixed-native-zoom200-320-search-reopened.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-search-reopened.json) | 423 |
| [fixed-native-zoom200-320-search-reopened.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-search-reopened.png) | 63320 |
| [fixed-native-zoom200-320-search-reopened.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-search-reopened.txt) | 4808 |
| [fixed-native-zoom200-320-search-return.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-search-return.json) | 423 |
| [fixed-native-zoom200-320-search-return.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-search-return.png) | 63301 |
| [fixed-native-zoom200-320-search-return.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320-search-return.txt) | 3165 |
| [fixed-native-zoom200-320.axe.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-320.axe.json) | 517393 |
| [fixed-native-zoom200-390-returned.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-returned.json) | 423 |
| [fixed-native-zoom200-390-returned.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-returned.png) | 59246 |
| [fixed-native-zoom200-390-returned.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-returned.txt) | 4571 |
| [fixed-native-zoom200-390-search-original.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-search-original.json) | 423 |
| [fixed-native-zoom200-390-search-original.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-search-original.png) | 88105 |
| [fixed-native-zoom200-390-search-original.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-search-original.txt) | 4684 |
| [fixed-native-zoom200-390-search-reopened.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-search-reopened.json) | 423 |
| [fixed-native-zoom200-390-search-reopened.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-search-reopened.png) | 97624 |
| [fixed-native-zoom200-390-search-reopened.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-search-reopened.txt) | 4808 |
| [fixed-native-zoom200-390-search-return.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-search-return.json) | 423 |
| [fixed-native-zoom200-390-search-return.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-search-return.png) | 87935 |
| [fixed-native-zoom200-390-search-return.txt](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390-search-return.txt) | 3165 |
| [fixed-native-zoom200-390.axe.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-390.axe.json) | 518511 |
| [fixed-native-zoom200-chrome-settings.png](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-chrome-settings.png) | 4722 |
| [fixed-native-zoom200-summary.json](../../../../evidence/v08/actual-refinement-335/fixed-native-zoom200-summary.json) | 4004 |
| [frozen-input/kanso-original-workspace.zip](../../../../evidence/v08/actual-refinement-335/frozen-input/kanso-original-workspace.zip) | 269689 |
| [frozen-input/kanso328-complete-workspace.zip](../../../../evidence/v08/actual-refinement-335/frozen-input/kanso328-complete-workspace.zip) | 380354 |
| [frozen-input/originals/1833b959-material-budget.csv](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/1833b959-material-budget.csv) | 309 |
| [frozen-input/originals/1833b959-workshop-layout.png](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/1833b959-workshop-layout.png) | 25034 |
| [frozen-input/originals/35dd1d83-original-offline-tool-list.txt](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/35dd1d83-original-offline-tool-list.txt) | 119 |
| [frozen-input/originals/5655ed31-original-workshop-notes.txt](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/5655ed31-original-workshop-notes.txt) | 2767 |
| [frozen-input/originals/5655ed31-workshop-layout.png](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/5655ed31-workshop-layout.png) | 25034 |
| [frozen-input/originals/6391aeba-material-budget.csv](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/6391aeba-material-budget.csv) | 309 |
| [frozen-input/originals/8dbb10ba-capture-doorway.txt](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/8dbb10ba-capture-doorway.txt) | 287 |
| [frozen-input/originals/8dbb10ba-workshop-layout.png](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/8dbb10ba-workshop-layout.png) | 25034 |
| [frozen-input/originals/98073cda-capture-doorway.txt](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/98073cda-capture-doorway.txt) | 287 |
| [frozen-input/originals/98073cda-workshop-layout.png](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/98073cda-workshop-layout.png) | 25034 |
| [frozen-input/originals/bench-setup-avery.png](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/bench-setup-avery.png) | 34982 |
| [frozen-input/originals/hotel-carry-route-avery.png](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/hotel-carry-route-avery.png) | 37775 |
| [frozen-input/originals/original-unsaved-draft-attachment.txt](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/original-unsaved-draft-attachment.txt) | 86 |
| [frozen-input/originals/squat-setup-205.png](../../../../evidence/v08/actual-refinement-335/frozen-input/originals/squat-setup-205.png) | 35551 |
| [frozen-manifest.json](../../../../evidence/v08/actual-refinement-335/frozen-manifest.json) | 2353 |
| [genuinely-empty-before-native-import.json](../../../../evidence/v08/actual-refinement-335/genuinely-empty-before-native-import.json) | 397 |
| [genuinely-empty-before-native-import.png](../../../../evidence/v08/actual-refinement-335/genuinely-empty-before-native-import.png) | 35857 |
| [genuinely-empty-before-native-import.txt](../../../../evidence/v08/actual-refinement-335/genuinely-empty-before-native-import.txt) | 118 |
| [inherited328/build-verification.json](../../../../evidence/v08/actual-refinement-335/inherited328/build-verification.json) | 785 |
| [inherited328/empty-one-full-equality.json](../../../../evidence/v08/actual-refinement-335/inherited328/empty-one-full-equality.json) | 22277 |
| [inherited328/empty-two-full-equality.json](../../../../evidence/v08/actual-refinement-335/inherited328/empty-two-full-equality.json) | 23498 |
| [inherited328/final-full-dark-axe.json](../../../../evidence/v08/actual-refinement-335/inherited328/final-full-dark-axe.json) | 946394 |
| [inherited328/final-full-light-axe.json](../../../../evidence/v08/actual-refinement-335/inherited328/final-full-light-axe.json) | 946321 |
| [inherited328/fixed-cold-complete-work.json](../../../../evidence/v08/actual-refinement-335/inherited328/fixed-cold-complete-work.json) | 42388 |
| [inherited328/fixed-whole-cold-offline-proof.json](../../../../evidence/v08/actual-refinement-335/inherited328/fixed-whole-cold-offline-proof.json) | 6274 |
| [inputs/kanso-original-workspace.zip](../../../../evidence/v08/actual-refinement-335/inputs/kanso-original-workspace.zip) | 269689 |
| [inputs/kanso328-complete-workspace.zip](../../../../evidence/v08/actual-refinement-335/inputs/kanso328-complete-workspace.zip) | 380354 |
| [inputs/originals/1833b959-material-budget.csv](../../../../evidence/v08/actual-refinement-335/inputs/originals/1833b959-material-budget.csv) | 309 |
| [inputs/originals/1833b959-workshop-layout.png](../../../../evidence/v08/actual-refinement-335/inputs/originals/1833b959-workshop-layout.png) | 25034 |
| [inputs/originals/35dd1d83-original-offline-tool-list.txt](../../../../evidence/v08/actual-refinement-335/inputs/originals/35dd1d83-original-offline-tool-list.txt) | 119 |
| [inputs/originals/5655ed31-original-workshop-notes.txt](../../../../evidence/v08/actual-refinement-335/inputs/originals/5655ed31-original-workshop-notes.txt) | 2767 |
| [inputs/originals/5655ed31-workshop-layout.png](../../../../evidence/v08/actual-refinement-335/inputs/originals/5655ed31-workshop-layout.png) | 25034 |
| [inputs/originals/6391aeba-material-budget.csv](../../../../evidence/v08/actual-refinement-335/inputs/originals/6391aeba-material-budget.csv) | 309 |
| [inputs/originals/8dbb10ba-capture-doorway.txt](../../../../evidence/v08/actual-refinement-335/inputs/originals/8dbb10ba-capture-doorway.txt) | 287 |
| [inputs/originals/8dbb10ba-workshop-layout.png](../../../../evidence/v08/actual-refinement-335/inputs/originals/8dbb10ba-workshop-layout.png) | 25034 |
| [inputs/originals/98073cda-capture-doorway.txt](../../../../evidence/v08/actual-refinement-335/inputs/originals/98073cda-capture-doorway.txt) | 287 |
| [inputs/originals/98073cda-workshop-layout.png](../../../../evidence/v08/actual-refinement-335/inputs/originals/98073cda-workshop-layout.png) | 25034 |
| [inputs/originals/bench-setup-avery.png](../../../../evidence/v08/actual-refinement-335/inputs/originals/bench-setup-avery.png) | 34982 |
| [inputs/originals/hotel-carry-route-avery.png](../../../../evidence/v08/actual-refinement-335/inputs/originals/hotel-carry-route-avery.png) | 37775 |
| [inputs/originals/original-unsaved-draft-attachment.txt](../../../../evidence/v08/actual-refinement-335/inputs/originals/original-unsaved-draft-attachment.txt) | 86 |
| [inputs/originals/squat-setup-205.png](../../../../evidence/v08/actual-refinement-335/inputs/originals/squat-setup-205.png) | 35551 |
| [metrics.json](../../../../evidence/v08/actual-refinement-335/metrics.json) | 36401 |
| [native-complete-edit-reloaded.json](../../../../evidence/v08/actual-refinement-335/native-complete-edit-reloaded.json) | 429 |
| [native-complete-edit-reloaded.png](../../../../evidence/v08/actual-refinement-335/native-complete-edit-reloaded.png) | 144331 |
| [native-complete-edit-reloaded.txt](../../../../evidence/v08/actual-refinement-335/native-complete-edit-reloaded.txt) | 4774 |
| [native-complete-edit-saved.json](../../../../evidence/v08/actual-refinement-335/native-complete-edit-saved.json) | 429 |
| [native-complete-edit-saved.png](../../../../evidence/v08/actual-refinement-335/native-complete-edit-saved.png) | 144394 |
| [native-complete-edit-saved.txt](../../../../evidence/v08/actual-refinement-335/native-complete-edit-saved.txt) | 4774 |
| [native-edit-save-reload.json](../../../../evidence/v08/actual-refinement-335/native-edit-save-reload.json) | 14773 |
| [native-keyboard-search-return-result.json](../../../../evidence/v08/actual-refinement-335/native-keyboard-search-return-result.json) | 429 |
| [native-keyboard-search-return-result.png](../../../../evidence/v08/actual-refinement-335/native-keyboard-search-return-result.png) | 285778 |
| [native-keyboard-search-return-result.txt](../../../../evidence/v08/actual-refinement-335/native-keyboard-search-return-result.txt) | 3409 |
| [native-keyboard-search-returned.json](../../../../evidence/v08/actual-refinement-335/native-keyboard-search-returned.json) | 429 |
| [native-keyboard-search-returned.png](../../../../evidence/v08/actual-refinement-335/native-keyboard-search-returned.png) | 276894 |
| [native-keyboard-search-returned.txt](../../../../evidence/v08/actual-refinement-335/native-keyboard-search-returned.txt) | 4673 |
| [native-mobile-320-returned.json](../../../../evidence/v08/actual-refinement-335/native-mobile-320-returned.json) | 424 |
| [native-mobile-320-returned.png](../../../../evidence/v08/actual-refinement-335/native-mobile-320-returned.png) | 73797 |
| [native-mobile-320-returned.txt](../../../../evidence/v08/actual-refinement-335/native-mobile-320-returned.txt) | 4577 |
| [native-mobile-320-search-entry.json](../../../../evidence/v08/actual-refinement-335/native-mobile-320-search-entry.json) | 424 |
| [native-mobile-320-search-entry.png](../../../../evidence/v08/actual-refinement-335/native-mobile-320-search-entry.png) | 35328 |
| [native-mobile-320-search-entry.txt](../../../../evidence/v08/actual-refinement-335/native-mobile-320-search-entry.txt) | 4753 |
| [native-mobile-320-search-results.json](../../../../evidence/v08/actual-refinement-335/native-mobile-320-search-results.json) | 424 |
| [native-mobile-320-search-results.png](../../../../evidence/v08/actual-refinement-335/native-mobile-320-search-results.png) | 86458 |
| [native-mobile-320-search-results.txt](../../../../evidence/v08/actual-refinement-335/native-mobile-320-search-results.txt) | 4733 |
| [native-mobile-390-returned.json](../../../../evidence/v08/actual-refinement-335/native-mobile-390-returned.json) | 424 |
| [native-mobile-390-returned.png](../../../../evidence/v08/actual-refinement-335/native-mobile-390-returned.png) | 106659 |
| [native-mobile-390-returned.txt](../../../../evidence/v08/actual-refinement-335/native-mobile-390-returned.txt) | 4606 |
| [native-mobile-390-search-entry.json](../../../../evidence/v08/actual-refinement-335/native-mobile-390-search-entry.json) | 424 |
| [native-mobile-390-search-entry.png](../../../../evidence/v08/actual-refinement-335/native-mobile-390-search-entry.png) | 66631 |
| [native-mobile-390-search-entry.txt](../../../../evidence/v08/actual-refinement-335/native-mobile-390-search-entry.txt) | 4767 |
| [native-mobile-390-search-results.json](../../../../evidence/v08/actual-refinement-335/native-mobile-390-search-results.json) | 424 |
| [native-mobile-390-search-results.png](../../../../evidence/v08/actual-refinement-335/native-mobile-390-search-results.png) | 127906 |
| [native-mobile-390-search-results.txt](../../../../evidence/v08/actual-refinement-335/native-mobile-390-search-results.txt) | 4733 |
| [native-mobile-search-return.json](../../../../evidence/v08/actual-refinement-335/native-mobile-search-return.json) | 766 |
| [native-search-open-return.json](../../../../evidence/v08/actual-refinement-335/native-search-open-return.json) | 9357 |
| [native-search-original-opened.json](../../../../evidence/v08/actual-refinement-335/native-search-original-opened.json) | 429 |
| [native-search-original-opened.png](../../../../evidence/v08/actual-refinement-335/native-search-original-opened.png) | 217908 |
| [native-search-original-opened.txt](../../../../evidence/v08/actual-refinement-335/native-search-original-opened.txt) | 3122 |
| [native-search-original-result.json](../../../../evidence/v08/actual-refinement-335/native-search-original-result.json) | 429 |
| [native-search-original-result.png](../../../../evidence/v08/actual-refinement-335/native-search-original-result.png) | 339908 |
| [native-search-original-result.txt](../../../../evidence/v08/actual-refinement-335/native-search-original-result.txt) | 4836 |
| [native-title-heading-updates.json](../../../../evidence/v08/actual-refinement-335/native-title-heading-updates.json) | 429 |
| [native-title-heading-updates.png](../../../../evidence/v08/actual-refinement-335/native-title-heading-updates.png) | 254884 |
| [native-title-heading-updates.txt](../../../../evidence/v08/actual-refinement-335/native-title-heading-updates.txt) | 4673 |
| [native-zoom-first-search-failure.json](../../../../evidence/v08/actual-refinement-335/native-zoom-first-search-failure.json) | 424 |
| [native-zoom-first-search-failure.observation.json](../../../../evidence/v08/actual-refinement-335/native-zoom-first-search-failure.observation.json) | 4512 |
| [native-zoom-first-search-failure.png](../../../../evidence/v08/actual-refinement-335/native-zoom-first-search-failure.png) | 47250 |
| [native-zoom-first-search-failure.txt](../../../../evidence/v08/actual-refinement-335/native-zoom-first-search-failure.txt) | 5020 |
| [native-zoom200-1440-search.json](../../../../evidence/v08/actual-refinement-335/native-zoom200-1440-search.json) | 426 |
| [native-zoom200-1440-search.png](../../../../evidence/v08/actual-refinement-335/native-zoom200-1440-search.png) | 389647 |
| [native-zoom200-1440-search.txt](../../../../evidence/v08/actual-refinement-335/native-zoom200-1440-search.txt) | 4857 |
| [native-zoom200-1440.axe.json](../../../../evidence/v08/actual-refinement-335/native-zoom200-1440.axe.json) | 532558 |
| [native-zoom200-1440.json](../../../../evidence/v08/actual-refinement-335/native-zoom200-1440.json) | 426 |
| [native-zoom200-1440.png](../../../../evidence/v08/actual-refinement-335/native-zoom200-1440.png) | 207828 |
| [native-zoom200-1440.txt](../../../../evidence/v08/actual-refinement-335/native-zoom200-1440.txt) | 4620 |
| [native-zoom200-320-query-focused-zero-width.json](../../../../evidence/v08/actual-refinement-335/native-zoom200-320-query-focused-zero-width.json) | 424 |
| [native-zoom200-320-query-focused-zero-width.png](../../../../evidence/v08/actual-refinement-335/native-zoom200-320-query-focused-zero-width.png) | 46934 |
| [native-zoom200-320-query-focused-zero-width.txt](../../../../evidence/v08/actual-refinement-335/native-zoom200-320-query-focused-zero-width.txt) | 4808 |
| [native-zoom200-320.axe.json](../../../../evidence/v08/actual-refinement-335/native-zoom200-320.axe.json) | 520227 |
| [native-zoom200-320.json](../../../../evidence/v08/actual-refinement-335/native-zoom200-320.json) | 424 |
| [native-zoom200-320.png](../../../../evidence/v08/actual-refinement-335/native-zoom200-320.png) | 33777 |
| [native-zoom200-320.txt](../../../../evidence/v08/actual-refinement-335/native-zoom200-320.txt) | 4571 |
| [native-zoom200-390-search.json](../../../../evidence/v08/actual-refinement-335/native-zoom200-390-search.json) | 424 |
| [native-zoom200-390-search.png](../../../../evidence/v08/actual-refinement-335/native-zoom200-390-search.png) | 87967 |
| [native-zoom200-390-search.txt](../../../../evidence/v08/actual-refinement-335/native-zoom200-390-search.txt) | 4808 |
| [native-zoom200-390.axe.json](../../../../evidence/v08/actual-refinement-335/native-zoom200-390.axe.json) | 520227 |
| [native-zoom200-390.json](../../../../evidence/v08/actual-refinement-335/native-zoom200-390.json) | 424 |
| [native-zoom200-390.png](../../../../evidence/v08/actual-refinement-335/native-zoom200-390.png) | 74398 |
| [native-zoom200-390.txt](../../../../evidence/v08/actual-refinement-335/native-zoom200-390.txt) | 4571 |
| [native-zoom200-chrome-settings.png](../../../../evidence/v08/actual-refinement-335/native-zoom200-chrome-settings.png) | 12837 |
| [native-zoom200-summary.json](../../../../evidence/v08/actual-refinement-335/native-zoom200-summary.json) | 3132 |
| [owned-process-shutdown.json](../../../../evidence/v08/actual-refinement-335/owned-process-shutdown.json) | 447 |
| [search-name-and-heading.json](../../../../evidence/v08/actual-refinement-335/search-name-and-heading.json) | 4460 |
| [semantic-chrome.log](../../../../evidence/v08/actual-refinement-335/semantic-chrome.log) | 5579 |
| [semantic-runtime.log](../../../../evidence/v08/actual-refinement-335/semantic-runtime.log) | 41 |
| [source-provenance.json](../../../../evidence/v08/actual-refinement-335/source-provenance.json) | 2117 |
| [text200-descendants-1440.axe.json](../../../../evidence/v08/actual-refinement-335/text200-descendants-1440.axe.json) | 857201 |
| [text200-descendants-1440.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-descendants-1440.enlargement.json) | 1133140 |
| [text200-descendants-1440.json](../../../../evidence/v08/actual-refinement-335/text200-descendants-1440.json) | 429 |
| [text200-descendants-1440.png](../../../../evidence/v08/actual-refinement-335/text200-descendants-1440.png) | 205810 |
| [text200-descendants-1440.txt](../../../../evidence/v08/actual-refinement-335/text200-descendants-1440.txt) | 4767 |
| [text200-descendants-320.axe.json](../../../../evidence/v08/actual-refinement-335/text200-descendants-320.axe.json) | 509869 |
| [text200-descendants-320.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-descendants-320.enlargement.json) | 1103413 |
| [text200-descendants-320.json](../../../../evidence/v08/actual-refinement-335/text200-descendants-320.json) | 424 |
| [text200-descendants-320.png](../../../../evidence/v08/actual-refinement-335/text200-descendants-320.png) | 43002 |
| [text200-descendants-320.txt](../../../../evidence/v08/actual-refinement-335/text200-descendants-320.txt) | 4606 |
| [text200-descendants-390.axe.json](../../../../evidence/v08/actual-refinement-335/text200-descendants-390.axe.json) | 511108 |
| [text200-descendants-390.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-descendants-390.enlargement.json) | 1103413 |
| [text200-descendants-390.json](../../../../evidence/v08/actual-refinement-335/text200-descendants-390.json) | 424 |
| [text200-descendants-390.png](../../../../evidence/v08/actual-refinement-335/text200-descendants-390.png) | 76936 |
| [text200-descendants-390.txt](../../../../evidence/v08/actual-refinement-335/text200-descendants-390.txt) | 4606 |
| [text200-stable-descendants-1440.axe.json](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-1440.axe.json) | 857201 |
| [text200-stable-descendants-1440.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-1440.enlargement.json) | 1059102 |
| [text200-stable-descendants-1440.json](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-1440.json) | 428 |
| [text200-stable-descendants-1440.png](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-1440.png) | 205810 |
| [text200-stable-descendants-1440.txt](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-1440.txt) | 4767 |
| [text200-stable-descendants-320.axe.json](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-320.axe.json) | 478806 |
| [text200-stable-descendants-320.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-320.enlargement.json) | 1084177 |
| [text200-stable-descendants-320.json](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-320.json) | 423 |
| [text200-stable-descendants-320.png](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-320.png) | 40487 |
| [text200-stable-descendants-320.txt](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-320.txt) | 4577 |
| [text200-stable-descendants-390.axe.json](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-390.axe.json) | 480045 |
| [text200-stable-descendants-390.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-390.enlargement.json) | 1084177 |
| [text200-stable-descendants-390.json](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-390.json) | 423 |
| [text200-stable-descendants-390.png](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-390.png) | 77882 |
| [text200-stable-descendants-390.txt](../../../../evidence/v08/actual-refinement-335/text200-stable-descendants-390.txt) | 4577 |
| [text200-stable-summary.json](../../../../evidence/v08/actual-refinement-335/text200-stable-summary.json) | 5003 |
| [text200-stable-with-root-1440.axe.json](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-1440.axe.json) | 857201 |
| [text200-stable-with-root-1440.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-1440.enlargement.json) | 1059746 |
| [text200-stable-with-root-1440.json](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-1440.json) | 428 |
| [text200-stable-with-root-1440.png](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-1440.png) | 205810 |
| [text200-stable-with-root-1440.txt](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-1440.txt) | 4767 |
| [text200-stable-with-root-320.axe.json](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-320.axe.json) | 478806 |
| [text200-stable-with-root-320.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-320.enlargement.json) | 1084821 |
| [text200-stable-with-root-320.json](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-320.json) | 423 |
| [text200-stable-with-root-320.png](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-320.png) | 40487 |
| [text200-stable-with-root-320.txt](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-320.txt) | 4577 |
| [text200-stable-with-root-390.axe.json](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-390.axe.json) | 480045 |
| [text200-stable-with-root-390.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-390.enlargement.json) | 1084821 |
| [text200-stable-with-root-390.json](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-390.json) | 423 |
| [text200-stable-with-root-390.png](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-390.png) | 77882 |
| [text200-stable-with-root-390.txt](../../../../evidence/v08/actual-refinement-335/text200-stable-with-root-390.txt) | 4577 |
| [text200-summary.json](../../../../evidence/v08/actual-refinement-335/text200-summary.json) | 6497 |
| [text200-with-root-1440.axe.json](../../../../evidence/v08/actual-refinement-335/text200-with-root-1440.axe.json) | 857201 |
| [text200-with-root-1440.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-with-root-1440.enlargement.json) | 1078982 |
| [text200-with-root-1440.json](../../../../evidence/v08/actual-refinement-335/text200-with-root-1440.json) | 429 |
| [text200-with-root-1440.png](../../../../evidence/v08/actual-refinement-335/text200-with-root-1440.png) | 205810 |
| [text200-with-root-1440.txt](../../../../evidence/v08/actual-refinement-335/text200-with-root-1440.txt) | 4767 |
| [text200-with-root-320.axe.json](../../../../evidence/v08/actual-refinement-335/text200-with-root-320.axe.json) | 509869 |
| [text200-with-root-320.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-with-root-320.enlargement.json) | 1104057 |
| [text200-with-root-320.json](../../../../evidence/v08/actual-refinement-335/text200-with-root-320.json) | 424 |
| [text200-with-root-320.png](../../../../evidence/v08/actual-refinement-335/text200-with-root-320.png) | 43002 |
| [text200-with-root-320.txt](../../../../evidence/v08/actual-refinement-335/text200-with-root-320.txt) | 4606 |
| [text200-with-root-390.axe.json](../../../../evidence/v08/actual-refinement-335/text200-with-root-390.axe.json) | 511108 |
| [text200-with-root-390.enlargement.json](../../../../evidence/v08/actual-refinement-335/text200-with-root-390.enlargement.json) | 1104057 |
| [text200-with-root-390.json](../../../../evidence/v08/actual-refinement-335/text200-with-root-390.json) | 424 |
| [text200-with-root-390.png](../../../../evidence/v08/actual-refinement-335/text200-with-root-390.png) | 76936 |
| [text200-with-root-390.txt](../../../../evidence/v08/actual-refinement-335/text200-with-root-390.txt) | 4606 |
| [typecheck.log](../../../../evidence/v08/actual-refinement-335/typecheck.log) | 0 |
