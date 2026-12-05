# Equipment 8: edit historical notes after a returned item is borrowed again

[Open candidate](https://susuky.github.io/productive-ui/studies/plain-brief-gear/refinement-8/app/) · [Frozen version](freeze.json)

A real review of Equipment 7 found that editing a previous loan's note was blocked after its returned camera was borrowed by someone else. The previous loan still had a recorder out on loan. The availability check incorrectly rechecked all historical items, including the camera already returned.

Equipment 8 checks the previous loan's currently active items when editing that loan. It retains all historical items and their return times. The existing availability check for creating a new loan remains in place.

## Operated before and after

The retained test creates two items through the visible product, loans both to Iris, returns only the camera, and loans that camera to Nora. It downloads the resulting native backup. The first version then refuses a note-only edit with its original visible conflict message.

That same actual download is imported into Equipment 8. The note edit succeeds, survives reload and appears in the next native download. Every other field compares equal, including the original camera return timestamp, the recorder's active relationship and Nora's new loan. A fresh browser context imports the actual updated download and exports the same complete native data.

The complete workflow passed at 1440 × 900 normal text and 390 × 420 with twice the original computed font size and numeric line height. The text enlargement keeps native browser control appearance and page scale 1.

| Actual result | Desktop | Short phone, doubled text |
|---|---|---|
| Historical note saved and retained on reload | Pass | Pass |
| Only the intended original note changed | Pass | Pass |
| Original return time and subsequent loan exact | Pass | Pass |
| Fresh-context native import/export exact | Pass | Pass |

[Full result](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/history-edit-results.json) · [Original complete input](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/original-inputs.json) · [Narrow source patch](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/source.patch)

Six actual native downloads are retained beside the test, including the two-item original loan, the partial-return/reloan baseline and both final fresh-context roundtrips. All five browser contexts were closed after the operated checks.

## Retained first probe

The first test tried the hidden header action on the empty-loan screen. The actual visible entry is the inline borrower form. That locator timeout, screenshot and original script are retained. The continuation uses the visible inline form with the two already-created items; it does not inject application state.

[Original locator failure](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/initial-locator-failure.log) · [Original script](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/verify-history-edit.py) · [Visible-form continuation](https://github.com/susuky/productive-ui/blob/main/evidence/v08/gear-8-followup/verify-history-edit-continuation.py)

Equipment 7 and its independent review remain unchanged. This implementation record assigns no new score; Equipment 8 is a separate candidate.
