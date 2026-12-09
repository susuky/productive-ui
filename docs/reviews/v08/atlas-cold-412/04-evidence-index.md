# Atlas cold review 412 — evidence index

Project root: `/home/nvidia/ping/productive-ui`.

## Sealed product judgment

- `docs/reviews/v08/atlas-cold-412/00-preregistered-rubric.md`: weights, thresholds and method before product exposure.
- `01-first-impressions.md`: original login 7.8, empty 8.4 and full-home 8.7 impressions.
- `03-product-verdict-sealed.md`: full product judgment, observations, actual journeys, failures and matched comparison.
- `03-product-scores-sealed.json`: fixed 88.5 score; daily use yes; stunning no; world class no.
- `05-closeout.md`: final operational close, drain and cleanup report.

## Complete native work

All files below are in `evidence/v08/atlas-cold-412/native/`.

| File | Bytes | Contents |
| --- | ---: | --- |
| original-complete-input.atlas | 660,958 | Entire supplied original: 365 records, 6 media records, 12 drafts. |
| atlas412-complete-after-offline.atlas | 673,702 | Entire main-account output after new training, attachment and cold offline continuation; restored as 379 records, 7 originals, 13 drafts. |
| atlas412-complete-recipient-continued.atlas | 673,914 | Entire recipient output after real continuation; the recipient note is retained unfinished at 982 characters. |
| original-squat-setup-205.png | 35,551 | Original attachment downloaded through the UI. |
| atlas412-setup-reference.png | 35,551 | Whole reference image added to the reviewer’s new workout. |
| lower-note-before.txt | 1,152 | Original full 1,149-character workout note. |
| lower-note-intended.txt | 1,449 | Full intended 1,442-character saved workout note. |
| plan-draft-before.txt | 1,049 | Original full unfinished plan note. |
| plan-draft-intended.txt | 1,258 | Full 1,256-character unfinished plan note. |
| atlas412-completed-session-note.txt | 341 | Full actual session review, 339 characters. |
| own-note-pre-offline-draft.txt | 576 | Full 574-character unsubmitted draft before cold closure. |
| own-note-offline-draft.txt | 774 | Full 772-character offline continuation. |
| recipient-note-intended-draft.txt | 984 | Full 982-character recipient continuation, left unfinished. |

## Fast visual entry points

All paths below are in `evidence/v08/atlas-cold-412/screens/`; originals are unchanged.

| Question | Evidence |
| --- | --- |
| Original complete-data first impression | `09-populated-first.png` |
| Login / stable empty first impressions | `01-first-render.png`, `03-empty-settled.png` |
| Complete original import | `08-restore-complete.png` |
| Saved long note / reload | `16-explicit-note-save.png`, `16-saved-note-reload.png` |
| Existing unfinished plan | `19-plan-draft-desktop-notes.png`, `19-plan-draft-phone.png` |
| Narrow and short editor | `20-plan-320x568.png`, `20-plan-390x400.png`, `21-short-after-dialog-scroll.png` |
| Direct root text enlargement | `20-plan-320-root200.png`, `22-plan-root200-footer.png` |
| Native browser 200% zoom | `22-native-zoom200-browser.png`, `23-native200-browser-ui.png`, `23-native200-draft-reopened.png` |
| Actual phone workout | `32-phone-first-set-logged.png`, `32-narrow-record-reloaded.png`, `33-phone-six-sets-logged.png`, `34-phone-completed-reloaded.png` |
| Journal and original image | `35-journal-phone.png`, `36-journal-one-result.png`, `39-preview-phone-settled.png`, `39-preview-phone-zoomed.png` |
| Full secondary surfaces | `40-health.png`, `40-food.png`, `40-supplements.png`, `40-analysis.png`, `40-technique.png`, `41-reports.png`, `41-coach.png`, `41-bookmarks.png` |
| Cold offline return and actual edit | `50-cold-offline-note.png`, `51-offline-draft-continued.png`, `51-offline-image-preview.png`, `52-online-cold-return.png` |
| Native export UI | `54-native-save-dialog.png`, `58-save-path-focused.png`, `59-export-saved.png` |
| Empty recipient / complete restore | `62-recipient-empty.png`, `66-recipient-restore-complete.png` |
| Recipient real continuation | `67-recipient-draft-continued.png`, `67-recipient-historical-note.png`, `68-recipient-plan-draft.png`, `69-recipient-attachment-preview.png` |
| Recipient complete output | `70-recipient-save-dialog.png`, `73-recipient-export-saved.png` |
| Actual plan context during workout | `76-workout-plan-context.png` |

## Matched screenshots

Candidate408 and reference404 imported the same full `atlas412-complete-after-offline.atlas`. Separate profiles/accounts; identical requested viewport and text settings; same complete note/draft text and UI steps. Account names differ.

- `75-candidate408-home-1440.png` / `75-reference404-home-1440.png`
- `75-candidate408-notes-390.png` / `75-reference404-notes-390.png`
- `75-candidate408-notes-390-text200.png` / `75-reference404-notes-390-text200.png`
- `75-candidate408-plan-320-text200.png` / `75-reference404-plan-320-text200.png`

The full measurement and exact readback result is `75-matched-reference-screens-result.json`.

## Raw operations and failures

Each executed controller command has its full script in `docs/reviews/v08/atlas-cold-412/steps/`. Each result or failure is retained in `evidence/v08/atlas-cold-412/`. Screenshot companions preserve full DOM text and control observations. The long journal output remains complete in its native JSON/text files.

Original failure files: 08, 24, 42, 55, 68, 71 `*-failure.json`. Native undo first attempt remains in 14’s result. Screenshot transition races remain in 02 and 38, with separate settled frames. Report-write transport rejection is separately retained as `78-seal-write-transport-failure.json`; the successful report was created with WebCodex write_file.

## Full browser session evidence

Five complete traces are retained after normal closure:

- `main-online-trace.zip`
- `main-offline-trace.zip`
- `main-returned-trace.zip`
- `recipient-trace.zip`
- `reference-trace.zip`

`events.jsonl`, owned server logs, X log, all screenshots and native outputs remain. Closed runtime/profile directories are rebuildable and are removed at closeout. Product source, frozen candidate/reference distributions and formal repositories were not edited.
