# Candidate392 benchmark

## Frozen basis

Implementation task `3187491c76974baebedef955183e1d89`; source basis `.artifacts/actual-refinement-379/frozen/candidate/source`; input `.artifacts/kanso-cold-382/final-native-output.zip` (765163 bytes, 30 notes, 118 versions, 23 attachments, 57 aliases). The earlier382 judgment and original evidence were left unchanged.

## Actual results

| Check | Observation | Evidence |
| --- | --- | --- |
| Build and typecheck | Three candidate builds exited0; final source passed tsc --noEmit and Vite | `candidate-build-freeze.log` |
| Root200 at1440 | Paragraph control changed from52×88px with28px text to154×48px; Insert is94px wide and horizontal | `before-text-enlargement.json`, `after-final-text-enlargement.json` |
| Normal320 | Paragraph, bold, undo, redo, insertion and more remain in one primary row | `after-final-normal-320-top.png` |
| Root200/fixed200 | All1358 original visible text characters preserved at1440/390/320; zero body text horizontal overflow; narrow enlarged controls wrap | `after-final-text-enlargement.json` |
| Actual Chrome200 | Native keys produced720/195/160 CSS-pixel viewports from1440/390/320, DPR2 throughout; all1358 text characters remained | `actual-chrome200-results.json`, `after-native200-*.png` |
| Graph long titles | Original visible title height39px versus59–78px content; revised titles42/63px with matching scroll height; no repeated note-kind row | `before-connected-graph.json`, `after-connected-graph.json` |
| Graph labels | No measured edge-label/node rectangle intersections at1440/390/320 | `after-connected-graph.json` |
| Graph keyboard navigation | Enter on the complete long-title card opened the correct original note | `keyboard-graph-navigation.json` |
| Touch | Real CDP touch input reported pointerType=touch and expanded the formatting menu at320 | `actual-touch.json`, `touch320-format-menu.png` |
| Writing and history | New657-character operational note; real undo/redo;739-character snapshot including attachment restored exactly | `new-work-intended-changes.json`, `meaningful-history-restore.json` |
| Native cancellation | Actual picker cancelled; product reported cancellation and retained work | `native-save-picker-first.png`, `native-save-cancelled.png` |
| Native attachment Save | Original new CSV439 bytes written; direct byte equality | `online-attachment-*.png`, controller request `native-attachment-save-success` |
|159 complete cold | Browser/server exit0; same profile; first page about:blank, server off, navigator.onLine=false;739-character note returned; useful offline append exported | `main-cold-offline-entry.json`, `main-cold-added-work.json` |
| Recipient A | Native empty export689 bytes, zero user records; full import/native readback; then340-character useful new note | `recipient-a-zero-before-import.json`, `recipient-a-full-readback-*.json`, `recipient-a-new-work.json` |
|152 complete cold | /usr/bin/google-chrome152.0.7977.82; whole browser/server exit0; same complete profile; first page about:blank; server off; offline command sent; navigator.onLine reported true | `chrome152-single-cold-entry.json` |
|152 workspace Save |792528-byte ZIP; only exported_at differed from the pre-close native artifact | `chrome152-single-cold-save-proof.json` |
|152 original photo Save |25034-byte workshop-layout.png directly equals original native bytes; browser exit0 | `chrome152-single-cold-save-proof.json` |
| Recipient B | Second native empty export689 bytes, zero user records; complete import, useful intervening work present, final native readback | `recipient-b-zero-before-import.json`, `recipient-b-full-readback-*.json` |
| Final original fidelity | Every original field and payload retained; both new-note paragraph sets present; new439-byte CSV exact; failures=[] | `final-fidelity.json` |

All evidence paths above are relative to `evidence/v08/actual-refinement-392`.

## Final material

`.artifacts/actual-refinement-392/final-native-output.zip`:792524 bytes;32 notes,124 versions,6 notebooks,3 relationships,61 aliases,24 attachments,1 pending draft.

The complete fidelity report compares original records by ID, original relative order, every original version/document/draft payload, original attachment bytes under their recorded storage-path remaps, and derived Markdown under those explicit location remaps. Raw differences are retained separately. Native import relocates attachment storage paths; export metadata records the current origin/time.

## Readability boundary

The explicit fit-all mobile graph overview scales four nodes to approximately0.50x. Titles are complete and label/node intersections are absent, but that overview has small text. The screenshots preserve this tradeoff for independent judgment. The152 server-off cold result and its navigator.onLine=true signal are reported separately from the159 strictly offline result.
