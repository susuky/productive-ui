# Reproduce Atlas 522

Start with the complete frozen Atlas 520 source. The helper copies its full regular-file tree, preserves the original media link and overlays the single published Journal owner.

```sh
/home/nvidia/.nvm/versions/node/v24.22.1/bin/node docs/reviews/v08/atlas-journal-522/prepare-atlas522.mjs atlas /home/nvidia/ping/productive-ui/.artifacts/atlas-summary-520/source NEW_DESTINATION
```

The observed replay contains 1,476 regular files, one changed owner and 1,475 unchanged files. See [SOURCE-MAP.json](SOURCE-MAP.json). Retain the existing read-only dependencies and original exercise-media target.

## Build

Run the existing TypeScript no-emit check from the complete candidate source. Build with the existing apps/web/vite.config.ts and candidate-owned cache/dist directories. Both commands exit 0; [build](../../../../evidence/v08/atlas-journal-522/03-BUILD.json) and [source replay](../../../../evidence/v08/atlas-journal-522/SOURCE-REPLAY.json) retain the actual results.

## Matched Journal

1. Start isolated baseline/candidate runtimes with fresh owned profiles, state directories and empty recipients using [neutral mechanics](NEUTRAL-LAUNCH.md).
2. Restore the same completed native archive from reviewer 521 through the product; observe 409 records, seven files and 11 drafts.
3. Open Review → Journal, choose Day and 2026-12-10 with the existing date control, then close Filters.
4. Open the card with Enter, read the 33 native controls and use Back to journal.
5. Capture 1440 × 900, 1024 × 900, 390 × 844 and 320 × 844 at scroll position 0. Wait for fonts.ready, 450 ms after each resize and decoded original exercise images.
6. Reload through the browser, read the same values, return to Today and export once through the OS Save dialog.
7. Compare full records, dates, headers/drafts, controls and original media metadata/raw bytes using only the explicitly listed recipient-owner mapping.

## Original Today entry

Use separate empty recipients for the original 441 active archive. Capture the original Today route at 1440 × 900 and 390 × 844 from baseline and final source, after fonts, original images and color transitions settle. Perform no Log, Finish or export in this presentation-only workspace.

Six matched pairs and one explicitly marked intermediate 320 px product image are public. Authentication, native archives, full notes, DOM, raw comparisons and initial source/dist remain private.
