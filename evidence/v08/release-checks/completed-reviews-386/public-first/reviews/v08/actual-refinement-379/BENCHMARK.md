# Kanso 379 — matched before/after observations

Before: complete candidate 365, using the complete 371 workspace. After: frozen 379, using the same complete workspace before adding new work. No records, drafts, history or media were reduced for layout captures.

| Actual view | Before | After |
|---|---:|---:|
| 1440 three-pane toolbar scroll / client width | 563 / 493px | 493 / 493px |
| Same toolbar height | 55px | 45px |
| 320 primary toolbar height | 99px | 53px |
| 320 toolbar scroll / client width | prior overflow | 265 / 265px |
| 390 primary toolbar height | 53px | 53px |
| 320 normal history reading viewport | 261.81px | 365.81px |
| 320 root-font 200% history reading viewport | 101.44px | 286.44px |
| 320 fixed-body 200% history reading viewport | 63.19px | 261.59px |

Six root/fixed 200% text cases at 1440, 390 and 320 retained the complete 1,189-character history text with no horizontal text overflow. The 320 More menu exposes eight visible secondary actions in two columns; actual touch and Escape were exercised. Difference navigation moved the shared reading viewport through the complete document, and restoration produced the expected body.

A separate native Chrome zoom operation changed 1440×900 / DPR 1 to 720×450 / DPR 2 with root font still 16px. The 1,281-character work note remained exact after real editing and reload. This observation is separate from text-only enlargement.

## Evidence map

Paths below are relative to evidence/v08/actual-refinement-379/.

- browser/007-before-desktop-history.*, 008-before-320-* and 009-before-320-collapsed.*: original desktop/phone geometry.
- browser/010-before-text-matrix.json and 014-after-text-matrix.json: full text enlargement matrices.
- browser/013-after-*, 015-after-v2-* and 016-*: corrected layout and actual secondary actions.
- Steps 018–028: selected-note replacement, preserved failures, real clipboard and final input-handler repair.
- Steps 029–031: attachment, history comparison/restoration and native Chrome 200%.
- Steps 032–042: full download, shutdown, first offline navigation, new offline work and two empty recipients.
- browser/043-final-* and 044-final-active-phone-toolbar.*: final-source captures.
- list-diagnostic/048-list-opened-history.png and 048-list-resized-history.png: later list observations with the same frozen candidate.
- comparisons/: full original, cold, recipient and final readback comparisons.

The fresh independent review is recorded separately under Kanso 382.

## Original paired phone views

Both views use the complete original workspace at 320px, before new work was added. The candidate capture records the toolbar layout repair; the final input-handler repair and complete data journey are recorded separately above.

| Before | After layout repair |
| --- | --- |
| ![Original 320px editor toolbar](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/actual-refinement-379/browser/009-before-320-collapsed.png) | ![Revised 320px editor toolbar](https://raw.githubusercontent.com/susuky/productive-ui/d3811e2bfbf7cd641ca1b72eee0b76c3188c4077/evidence/v08/actual-refinement-379/browser/015-after-v2-320-toolbar.png) |
