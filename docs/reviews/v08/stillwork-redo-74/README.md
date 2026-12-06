# Stillwork39 — complete document Redo

The fresh ordinary71 reviewer found that a document middle edit could be undone but neither Ctrl+Shift+Z nor Ctrl+Y restored it. The current frozen38 verdict remains 96/100. This follow-up implements a real forward history and preserves the original full document.

## Implemented behavior

The per-document edit history now retains past and future snapshots. Undo saves the current state before restoring its predecessor. Redo restores that saved forward state. A new edit clears the abandoned forward branch. Title and body changes share the document history. Switching documents and Delete/Undo retain the existing per-document history object.

The existing Undo button, keyboard shortcuts, save boundaries, native backup schema, document IDs and conversation links remain in use. The canonical demo receives exactly demo.js, index.html and sw.js from frozen39. The service-worker version changes with the corrected script.

## Same-input result

| Operation | Frozen38 | Frozen39 |
| --- | --- | --- |
| Native middle edit and full Undo | Pass | Pass |
| Ctrl+Shift+Z restores entire edit | Fails; remains original | Pass |
| Ctrl+Y restores entire edit | Fails; remains original | Pass |
| Title Undo/Redo preserves body | Recorded in follow-up | Pass |
| New edit after Undo discards old Redo branch | Recorded in follow-up | Pass |
| Complete final state after whole-browser offline restart | Recorded in follow-up | Pass |
| Fresh-profile native import/export | Recorded in follow-up | All complete fields exact |

The focused replay passes 26 checks. All unrelated conversations, replies, saved notes, unsaved note drafts, identities, order, prior activity and relationships remain exact. The final native backup preserves the intended full title and body. A separate canonical import/offline replay passes six checks, including the actual offline service-worker response and complete values after closing the whole browser.

## Evidence and replay

- [Complete replay outcome](../../../../evidence/v08/stillwork-redo-74/verification.json)
- [Before: full original/edit/Undo/Redo text](../../../../evidence/v08/stillwork-redo-74/before-complete-edit-values.json)
- [After: full original/edit/Undo/Redo text](../../../../evidence/v08/stillwork-redo-74/after-complete-edit-values.json)
- [Final native workspace](../../../../evidence/v08/stillwork-redo-74/after-native-final.json)
- [Offline reopened native workspace](../../../../evidence/v08/stillwork-redo-74/after-native-offline-reopened.json)
- [Fresh-transfer native workspace](../../../../evidence/v08/stillwork-redo-74/after-native-fresh-transfer.json)
- [Canonical verification](../../../../evidence/v08/stillwork-redo-74/canonical/verification.json)
- [Exact source patch](implementation.patch)
- [Replay](replay.py) and [canonical replay](canonical-replay.py)
- [Frozen application](../../../studies/stillwork/refinement-39/demo/)

The first two harness attempts used hidden desktop navigation selectors. Their scripts, full errors and partial observations are retained. The third uses the visible Documents control on desktop and its existing picker on phone, with no forced clicks.

The shipping interaction guidance now requires preserving Undo, Redo and the new branch after Undo whenever an editor manages its own history. The existing narrow-editor regression also checks both Redo shortcuts. No new independent score is assigned by the implementer.
