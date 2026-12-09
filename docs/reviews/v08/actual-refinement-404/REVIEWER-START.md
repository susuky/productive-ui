# Training Atlas 404 — independent review entry

This is an operational entry packet. Establish your own product criteria and weights before opening the app or any product source. Seal first impressions before substantive work. Keep the product verdict separate from any later Skill assessment.

## Candidate and reference

- Candidate frontend: `.artifacts/actual-refinement-404/atlas-dist`
- Reference frontend: `.artifacts/actual-refinement-396/after/atlas-dist`
- Shared, read-only backend/source base: `.artifacts/actual-refinement-396/after/atlas-source`
- Candidate source changes: `docs/reviews/v08/actual-refinement-404/candidate/`
- Candidate unified patch: `docs/reviews/v08/actual-refinement-404/source.patch`

The complete candidate is the read-only 396 source base plus these changed files. Public assets are reused from the existing 396 distribution. Product source is for inspection after the reviewer has sealed the product verdict.

## Complete original input

Use the existing native file:

`.artifacts/atlas-cold-393/native/final-recipient-b.atlas`

It contains 365 records, 6 original media entries, and 12 unfinished drafts (3 plan drafts and 9 session-note drafts). Import this complete native file through the app. Do not replace it with fixtures or synthetic short text. Keep full original native input/output and first failures.

## Run a genuinely empty local instance

Use the existing launcher:

`.artifacts/actual-refinement-396/after/review-tools/launch-atlas.py`

See `REPLAY.md` for exact launch and build commands. A new state directory creates an empty local recipient. Use a new browser profile as well. The local account name is reviewer-chosen; the password is the `accessCode` in that state's `access-private.json`. Keep the other private field out of output.

Use separate persistent browser contexts for reference, candidate, and each recipient. Browser cookies are scoped to the localhost host, so different ports inside one shared context do not isolate those accounts.

## Review work

Use the app as a person with existing workout history, original images, long notes, and unfinished plans. Choose your own meaningful edits and continuation tasks. Compare actual screenshots at identical sizes and equivalent content/state. Include desktop, phone width, narrow width, enlarged text, keyboard input with native Undo/Redo, saved work, and return after closing the entire browser.

For a cold offline return, close the entire owned browser, stop the corresponding server, reopen the same profile with network disabled before the first navigation, and continue real work. For each empty recipient, capture empty native output before importing a complete output from the prior workspace, then continue meaningful work and retain the complete resulting native output.

Keep physical-device testing, viewport emulation, text enlargement, and native browser zoom distinct in the report.

## Isolation and closeout

Formal Training Atlas and Kanso repositories and candidate396 remain read-only. Use only an assigned new runtime/profile/evidence scope and assigned ports/display. Reuse installed dependencies and browser binaries. Do not clone, install, download, or make complete duplicate source/dist/profile/archive copies. Keep root filesystem below 80%; never move to /mnt/hdd.

Use one managed controller. Close every owned browser, server, and X process normally, drain the controller, and delete closed rebuildable runtime/profile directories after preserving unique evidence and complete native outputs.
