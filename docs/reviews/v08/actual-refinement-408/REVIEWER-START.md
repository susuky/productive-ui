# Training Atlas 408 — independent review entry

This packet contains operational information. Establish your own product criteria and weights before opening the app, screenshots, product source, other reviews, or scores. Seal first impressions before substantive work. Seal the product verdict before reading product source or undertaking a separate Skill assessment.

## Candidate and reference

- Candidate frontend: `.artifacts/actual-refinement-408/atlas-dist`
- Reference frontend: `.artifacts/actual-refinement-404/atlas-dist`
- Shared read-only backend/source base: `.artifacts/actual-refinement-396/after/atlas-source`
- Source layer404: `docs/reviews/v08/actual-refinement-404/candidate/`
- Source layer408: `docs/reviews/v08/actual-refinement-408/candidate/`
- Candidate delta from404: `docs/reviews/v08/actual-refinement-408/source.patch`

The complete candidate is the396 source base with the404 layer and then the408 layer applied. Public assets are reused from the existing396 distribution. Inspect source after sealing the product verdict.

## Complete original input

Use the entire existing native file:

`evidence/v08/atlas-cold-401/native/original-complete-input.atlas`

It contains 365 records, 6 media asset records, and 12 unfinished drafts: 3 plan drafts and 9 session-note drafts. Import it through the application's complete-backup workflow. Preserve full original input/output, media, long text, and first failures.

## Start an isolated local workspace

Use the existing launcher:

`.artifacts/actual-refinement-396/after/review-tools/launch-atlas.py`

Exact commands and installed browser locations are in `REPLAY.md`.

A new state directory and browser profile create a genuinely empty workspace. The reviewer chooses the local account name and uses the state's `accessCode` as its password. Keep the other private field out of output.

Use a separate persistent browser context per account/origin. Different localhost ports inside one context share host cookies.

## Work to review

Use the app as a person with existing workout history, original images, long notes, and unfinished plans. Choose meaningful continuation and editing tasks. Compare actual screenshots at identical sizes and equivalent content/state. Include phone and desktop layouts, enlarged text, keyboard editing with native Undo/Redo, explicit save, reload, and return after closing the entire browser.

For a cold offline return, close the complete browser, stop the server, and set offline before navigating in the reopened profile. When reviewing a recipient handoff, capture its empty state before importing a complete output, then continue real work and retain its complete resulting native output.

Report viewport emulation, physical-device use, direct text enlargement, and native browser zoom as the methods actually used.

## Scope and closeout

Use the assigned review scope, port range, and display. Reuse the complete candidate, assets, browser, and dependencies. Keep frozen sources and formal Training Atlas/Kanso repositories read-only.

Use one managed controller. Close all owned browsers, servers, and X normally, drain the controller, and remove closed rebuildable runtime/profile directories after retaining complete native outputs and unique evidence.

This entry contains no author score or product verdict.
