# CUE 402 — one running order, complete working notes

CUE now keeps the current cue inside the running order, gives a full note the phone's reading width, and carries a pending correction through cancellation, recovery, offline return and handoff.

[Open the complete candidate](candidate/index.html) · [Final source patch](final-source.patch) · [Neutral review entry](REVIEWER-START.md)

## Matched before and after

Both original workspaces were imported through the UI into empty profiles. The primary input has **8 shows, 27 cues, 2 drafts and 87 history entries**; the alternate has **8 shows, 29 cues, 2 drafts and 61 history entries**. All authored values stayed equal during the read-only comparison. Only view selection changed.

| Actual rendered condition | Before | Final candidate |
|---|---:|---:|
| First primary cue, 320 × 640 | y = 608.39 px | y = 248.61 px |
| Cue rows intersecting that viewport | 1 | 3 |
| Primary cue titles in the running view | 5, including a repeated current cue | 4, each once |
| Alternate full-note width, 320 px | 164 px | 265 px |
| Alternate full-note width, 390 px | 234 px | 335 px |
| Alternate full-note width, 1440 px | 1,001 px | 576 px |
| Original primary / alternate note | 750 / 686 characters | 750 / 686 characters, exact |

| Same primary work, 320 × 640 | |
|---|---|
| Before | After |
| ![Original running order](../../../../evidence/v08/actual-refinement-402/08-baseline-night-320.jpg) | ![CUE Runline with the same work](../../../../evidence/v08/actual-refinement-402/13-runline-night-320.jpg) |

Runline and Call desk were both rendered with each complete original input at 1440 × 900, 390 × 640 and 320 × 640. Runline retains one clear reading order on the phone. Call desk remains available through the development composition query.

- [Primary matched measurements](../../../../evidence/v08/actual-refinement-402/13-two-compositions-matching-layout.json)
- [Alternate before](../../../../evidence/v08/actual-refinement-402/40-alt-before-measurements.json) · [Alternate after](../../../../evidence/v08/actual-refinement-402/41-alt-after-measurements.json)
- [Full-width original note](../../../../evidence/v08/actual-refinement-402/17-full-note-improved-320.jpg)
- [Original comparison inputs](../../../../evidence/v08/actual-refinement-402/primary-original-complete.json) · [Complete alternate input](../../../../evidence/v08/actual-refinement-402/alternate-original-complete.json)

## Work that was actually completed

The night show's rain cue was cancelled from its open editor with a meaningful unfinished correction. Its original saved record stayed intact; the entire new text remained a draft. Undo restored the cue. A separate LX 41 correction was saved, then Redo cancelled the rain cue while preserving that later correction and every pending draft.

The rain cue was restored through its existing action, its draft continued and saved. The original failure sequence was replayed: download native data, close Data, immediately focus Undo and press Enter. The saved correction was reversed, focus landed on Redo, and no dialog reopened. An unchanged Save retained Redo; replay restored the full saved note.

The same complete workspace also exercised:

- Completion of the next active cue.
- Reordering across a cancelled cue, then undoing that order.
- Finding a cancelled cue by text that existed only in its pending draft.
- Creating a real new cue from the cancelled filter; the result appeared after Save.
- Reading the complete cancellation before/after values, restoring that version and undoing the restoration.
- Cancelling the remaining cue in an original alternate show, reaching its empty active state, and retrieving the retained record.
- Escape and ordinary close from Data and History.

The bounded note editor keeps the native caret visible. A real return failure was retained: the caret returned to character 858 but its note scroll changed from 1,686 px to 0. The correction retains the field's own scroll position as well as selection and the outer editor position. The same return then preserved 1,686 px.

[Cancellation, neighboring work and recovery](../../../../evidence/v08/actual-refinement-402/22-cancel-redo-after-neighbor-full.json) · [Immediate keyboard replay](../../../../evidence/v08/actual-refinement-402/26-focus-replay-result.json) · [First scrolled-return failure](../../../../evidence/v08/actual-refinement-402/28-first-scrolled-editor-return.json) · [Corrected return](../../../../evidence/v08/actual-refinement-402/29-fixed-scrolled-editor-return.json)

## Existing installation and real offline return

The original 394 profile received the changed application through an ordinary navigation with its existing storage and HTTP cache retained. The live document loaded the release402 script, stylesheet and service worker. Its complete native export remained equal to the export taken before the update: **93,717 bytes, 8/27/2/87**.

All nine owned Chromium processes exited. Both temporary servers exited with code 0 and their ports refused connections. A new browser opened the existing profile with offline mode already active at about:blank. Its first app navigation returned 200 from the service worker and reopened the complete 337-character pending draft.

Actual offline work continued and saved that note, left a new 446-character pending draft, reloaded, read the same text and exported the full workspace.

- [Installed update, actual assets and unchanged native values](../../../../evidence/v08/actual-refinement-402/43-existing-install-update-result.json)
- [Whole-process and stopped-port proof](../../../../evidence/v08/actual-refinement-402/44-whole-process-cold-proof.json)
- [Offline first navigation](../../../../evidence/v08/actual-refinement-402/44-offline-first-navigation.json)
- [Offline work and full text](../../../../evidence/v08/actual-refinement-402/45-offline-work-result.json)

## Two empty recipients continued the work

Each recipient used a new browser profile and first exported an empty workspace with zero shows, cues, drafts and history. A received the complete offline export. B received A's complete result. Each received native workspace was equal to its sending native workspace before further work.

| Actual recipient work | A | B |
|---|---:|---:|
| Received pending note | 446 characters | 545 characters |
| Continued and saved note | 502 characters | 599 characters |
| Final pending continuation | 545 characters | 640 characters |
| New actual cues | 1 | 1 |
| Final native bytes | 123,528 | 129,786 |
| Shows / cues / drafts / history | 8 / 29 / 3 / 110 | 8 / 30 / 3 / 113 |

All original show metadata, 27 original cue IDs, complete original history prefixes and both original drafts remain. Four original cue records have deliberate changes: completion, explicit cancellation state, the LX correction and the continued rain note. Three new cues account for the increase from 27 to 30.

The alternate branch preserves all original 29 cue IDs, metadata, history and both drafts. Its one deliberate change cancels the remaining cue while retaining a new pending correction.

[Full comparison results](../../../../evidence/v08/actual-refinement-402/47-complete-work-results.json) · [Every changed original value](../../../../evidence/v08/actual-refinement-402/47-primary-to-final-full-comparison.json)

Complete files:

- [Offline workspace](../../../../evidence/v08/actual-refinement-402/45-offline-complete.json)
- [Recipient A](../../../../evidence/v08/actual-refinement-402/46-recipient-a-complete.json)
- [Recipient B, final](../../../../evidence/v08/actual-refinement-402/46-recipient-b-complete.json)
- [Alternate branch](../../../../evidence/v08/actual-refinement-402/42-alternate-last-cue-full.json)
- [Human-readable handoff](../../../../evidence/v08/actual-refinement-402/45-offline-handoff.md)

The handoff contains every current saved note, history text, pending note and cancelled cue heading from its exporting workspace.

## Rendering and source validation

Actual Chrome 200% zoom changed the 1440 × 900 viewport to **720 × 450 CSS px, DPR 2**. At that setting native Undo/Redo and Save preserved the complete edited note; all three footer actions remained inside the viewport. The browser-frame capture shows the native 200% setting.

[Native browser frame](../../../../evidence/v08/actual-refinement-402/36-native200-browser.jpg) · [Actual enlarged editing result](../../../../evidence/v08/actual-refinement-402/37-native200-edit-result.json)

Normal desktop and 320px rendered audits and independent axe checks returned no findings. Normal and directly enlarged active-dialog audits also returned no findings. The original body audits retained clipping reports for the inert document behind a native modal. That observed tool issue is repaired and replayed separately in [Skill405](../skill-refinement-405/README.md).

Both final JavaScript files pass Node syntax checks. The original 54,134-byte prepared patch remains in source.patch; the final 56,094-byte patch also includes full-width phone reading, a bounded native textarea and retained field scroll. The original preparation and replay instructions remain available.

Owned browser contexts, both servers, the browser worker and X402 closed normally. Cleanup and the publication controller's final drain are recorded in the closeout receipt.

Independent acceptance is the next review from the neutral entry. The original398 judgment remains **85/100**.
