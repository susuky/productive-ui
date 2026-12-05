# Input and execution provenance

## Authorized source and output

- WebCodex ll1 task: `248083eb89564491a9abe4fd95b5778b`.
- Authorized project: `/home/nvidia/ping/productive-ui`.
- Ordinary brief: [ordinary-brief.txt](ordinary-brief.txt), copied exactly from the supplied request.
- Original readable app: `docs/studies/plain-brief-gear/initial/app/`.
- Original entered work: `docs/studies/plain-brief-gear/user-work/entered-work.json`.
- All writes for this continuation: `docs/studies/plain-brief-gear/continuation/`.
- Existing docs server on port 5840 was used. No existing service was stopped or replaced.

## Input reads

The structured record is [input-reads.json](input-reads.json).

1. Checked exact ancestor paths for applicable AGENTS.md instructions; only the repository-root AGENTS.md existed and was read.
2. Copied the complete `skills/productive-ui/` directory into `run-input/skill/` at the start, before reading the skill main file. All design chapter reads use this frozen copy.
3. Read the frozen main skill and the art-direction, typography, frontend-engineering, refinement, quality-frontier, measurement and accessibility chapters. The design-systems and interaction chapters were read in the final consistency pass. The frozen audit and measurement modules were executed in the browser.
4. Read the supplied app's index.html, app.js, styles.css, sw.js and manifest.webmanifest to preserve its state, import/export contract, styles and offline behavior. Its icon.svg was loaded in the rendered app and copied with the complete six-file source.
5. Read package.json for available runtime and dependency information. No test scripts or examples named there were opened.
6. Selected the supplied entered-work JSON through the original app's visible Import controls in a private Playwright context. The confirmation produced two gear records and one loan. Actual UI downloads were then read for the equality and return-result checks.
7. Inspected the original populated desktop, detail, return, history, inventory, new-loan form and phone states. Used the original current-loan composition and visual grammar as the supplied product reference.
8. Read only this continuation's generated source, notes, screenshots, browser states, downloads and verification reports during implementation, comparison and self-refinement.
9. Executed `scripts/check.py` as permitted, redirecting its output to the continuation's checks directory without reading that output. Executed JavaScript syntax checks and Git checks scoped to the authorized paths.

The unrelated examples linked from frozen chapter text were not opened. No earlier reviews, scores, benchmark files, initial builder README/run-log, parent task summaries, other task records or unrelated artifact contents were used. No design skill other than the frozen Productive UI was used.

## Incidental exposure

- Initial tool discovery returned a large, truncated list of ll1 tool metadata. This contained tool schemas/descriptions, not another task or artifact's contents.
- Allowed package.json content exposed names of unrelated test scripts. Those names did not supply design input.
- Frozen skill chapters contain their own worked examples and references. These bundled chapter contents are part of the authorized input; their linked projects were not read.
- The parent confirmed that the repository-wide check's exit 1 was expected while other task directories were still being completed. No such directory or its output was inspected.
- A documentation-only child-agent spawn was attempted without requesting a review; it failed because all agent slots were occupied. No child output was received.

## Actual browser work

All interaction used installed Playwright Chromium and private contexts. The native client browser was not used. Data imports, edits, returns, archive/restore, drafts, undo and downloads used visible controls. Read-only DOM inspection, screenshots and the frozen browser probes recorded results. Storage failure was induced only inside an isolated browser context, then the original setItem function was restored and the visible confirmation action retried.

Only one captured command worker was live at a time. Every process result was drained; all owned browser instances close in finally blocks. No worker, browser, new server, Git commit or publication is left by this continuation.

## Preservation and freeze

The original data model and localStorage key remain unchanged. The final actual backup has the exact same `data` object as the original entered work and the before download. Its IDs, equipment fields, borrower, dates, note, item order and partial-return state are unchanged. The normal download timestamp is generated at export time.

The initial source and user-work directories have clean scoped Git status. The original first delivery remains available at its original URL. This continuation is frozen only after implementation, browser use, self-refinement, normal-size image inspection and documentation. No external review or score was consumed before freeze. Actual start, first-complete, final-freeze and elapsed time are recorded in [timing.json](timing.json).
