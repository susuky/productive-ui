# Home and Stillwork · repair 21

Source frozen at **2026-12-05T11:33:54.369749+00:00**.

## Changes

- Notes data in the existing Documents action row exports JSON and opens a confirmation dialog for import.
- A scoped service worker caches the workspace shell, scripts, styles, mark and local font.
- The original top row contains mobile comparison, GitHub and reset actions in a menu. Long titles remain complete in a scrollable field, grow on focus and return to their beginning on blur.
- Save feedback stays outside document flow. The mark uses one flex line and scales with text.

## Recorded work and results

- A real seven-note download was imported into a new context. Every title, body and time was read through the UI and matched exported values. Cancelling first kept the six sample notes.
- The authored note has a 124-character title and a 3,846-character body. Save, reload, unsaved document switching, Preview/outline, Inbox/Documents navigation and public homepage popup roundtrip retained it.
- The original candidate reproduced ERR_INTERNET_DISCONNECTED; H21 and the fresh-import context reloaded offline with the authored body intact.
- At 390x420 the body start moved y522.31 to y254.38px; the content region grew 159 to 211px. The top bar moved 115 to 53px.
- The original controls were used from the 2x menu. Tab reached Export notes and Enter produced a second real download.
- Five normal viewport sizes were captured for homepage and the open document. The final editor snapshot includes 74 rendered elements and HTML; initial and post-input 2x mismatch arrays are empty.
- Intermediate mark-clipping screenshots and baseline structural-selector mismatches remain. Saving in the old candidate inserted an inline-feedback div and shifted selector paths. The new floating feedback preserves the tested paths.

## Evidence

Evidence root: evidence/v08/home-repairs-21/

- raw/H-fresh-ui-values.json
- raw/after-H-editor-ready-fonts.json
- raw/after-H-editor-ready-post-input-fonts.json
- raw/before-H-editor-post-input-fonts.json
- raw/original-public-install-terminal.json
- raw/implementation-failures.json
- raw/validation.json
- raw/session.jsonl
- screenshots/after-H-editor-390x420-ready.png
- screenshots/after-H-editor-2x-ready.png
- downloads/

The evidence retains actual downloads, paired screenshots, original input and timestamped operations. Each candidate has source-before, source-after, a unified source.patch and source-freeze.json. No new rating was assigned.

## Integration and validation

Only four files differ in the H21 source patch: docs/demo/demo.js, docs/demo/index.html, docs/demo/sw.js and docs/demo/v08.css. Main homepage/demo sources and scripts/verify-demo.mjs were not edited by this task. Copy the changed files from source-after/docs or apply source.patch against its captured baseline.

The after overlay is http://127.0.0.1:5971/ with workspace /demo/. The before overlay is http://127.0.0.1:5972/. Both serve captured files at their original paths, falling back to repository docs for other assets. They remain available for the independent reviewer.

All eight owned application/SW JavaScript syntax checks passed. The required shared-repository scripts/check.py run exited 1 because it traversed the partial source snapshots as standalone sites and reported relative links. Its complete output is retained in raw/validation.json. Root is handling archive scan scope during integration; maintained page links remain a release gate.

The public copy action returned the same installation command as the original review. Its original actual installer terminal record is retained; no installer source was read before the original verdict freeze. The implementation used the already-installed Playwright through the authorized ll1 task. Interaction entered real fields and controls; no application state was injected. Font tests first snapshot rendered elements including HTML, measure numeric line height (using a same-font probe for normal), then apply absolute pixel values at 2x in a test-only stylesheet. Load/fonts/finite animations/animation frames/UI states/service-worker control were awaited; no fixed sleeps were used.

The browser worker closed all 13 contexts and drained with exit 0. The overlay servers remain on 5971/5972. Cleanup and exact stage paths are in manifest.json.
