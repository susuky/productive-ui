# Porting refinement424

Base: complete frozen415 source. This diff was produced by direct comparison of every one of the571 source files with that baseline. Exactly four files differ.

Patch: `evidence/v08/actual-refinement-424/targeted-refinement.patch`.

## History group — port together

- `src/App.tsx`: move the existing Restore button/handler into the history header, preserving the selected version ID and current restore flow. Retain the full accessible name; the visible short label already exists in the translation catalog.
- `src/writer-controls.css`: keep that action in the existing header, make the mode bar sticky, and reclaim the global mobile dock area while the history panel is open. Closing history restores the dock through the existing conditional layout.
- `src/components/VersionContent.tsx`: include the rendered mode-bar height in the automatic first-change offset, so the changed passage remains below the sticky controls.

The three hunks jointly produced239.8125px of reading height at390 × 400, with native version selection, restore and continuation working. The existing native select and history records were retained.

## Catalog constraints

Both changes are in `src/daily-reading.css`:

1. The notebook metadata item should fill its reserved grid column. Remove the inherited40% maximum from that grid item; preserve the surrounding layout's own column structure.
2. A two-line excerpt requires `display:-webkit-box`, vertical box orientation, the two-line clamp and hidden overflow together. Keep the complete summary/source values and opening behavior.

These are presentation constraints to apply at the corresponding elements in the destination layout. The portable diff supplies the exact tested415 implementation; the destination layout determines its final selector and column placement.

## Verification after porting

Use the complete native workspace and the same consequential cases: the selected original manual version at390 × 400; scrolling, first-change positioning, native selection and restore; settled320px search with all12 results; the desktop notebook metadata row; native body/title Undo/Redo; and complete native record/media preservation.

The matched measurements and raw receipts are in `AUTHOR-REPORT.md` and `evidence/v08/actual-refinement-424/`. The424 author run did not read or change419.
