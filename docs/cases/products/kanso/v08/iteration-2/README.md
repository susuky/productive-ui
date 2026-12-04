# Kanso v0.8 — iteration 2

Status: K1–K5 repaired in actual source, final build deployed, ready for independent cold review.

## Review URLs

- Final production build with the original cold-review fixture (16 notes): http://100.99.131.77:5201/?view=home
- Same final build with the matched 14-note fixture: http://100.99.131.77:5202/?view=home
- Live application: http://100.99.131.77:4310/?view=home
- Original cold-review build for comparison: http://100.99.131.77:4330/?view=home
- Source preview: http://100.99.131.77:5200/?view=home

5201 and 5202 serve /tmp/kanso-v08/dist-iteration2. This directory contains the final canvas resize repair, and the same source was built and deployed through the existing Docker Compose service.

## Repairs

| Finding | Delivered behavior | Evidence |
| --- | --- | --- |
| K1 | Opening a search result uses the reading space without an unrelated middle column. The saved list preference remains unchanged. Database opening also clears the irrelevant canvas scope. | flows/results.json; cold-matched/final-desktop-reading.png |
| K2 | Empty mobile properties move behind the existing property entry. Filled metadata stays compact. Mobile tabs use a single trigger and a full-title popover. Tag and property editing, body focus, save and reload remain usable. | flows/phone-metadata-edited.png; cold-matched/measurements.json |
| K3 | Actual relation edges determine connected components. Chains follow readable folded paths; cyclic and branching components use bounded force layout. Saved manual positions, drag/reset and edge provenance remain. Local relation panel begins at its own top. | graph-results.json; graph-after-*.png; graph-local-after-*.png |
| K4 | Selected source/open-source action leads the canvas. Drawing tools appear on request and retain all existing capabilities. New note insertion fits content. Resize computes absolute zoom from scene coordinates and available dimensions. | flows/canvas-focused-narrow.png; cold-matched/final-canvas-narrow.png; flows/results.json |
| K5 | The existing phone save icon opens a touch-visible explanation for offline, pending, saved and error states, with retry when relevant. No new full row. | flows/short-offline-explanation.png; flows/results.json |
| Narrow homepage | Featured note height is reduced and the first regular content row becomes visible. | matched-after-narrow-entry.png; cold-matched/measurements.json |

Two active compositions were rendered: direct writing/reading and the existing optional reading-plus-local-graph workspace. The direct composition is the default search destination; the research arrangement remains an explicit workspace choice. See cold-matched/final-desktop-reading.png and cold-matched/final-desktop-composition-b-research.png. The graph force-only prototype was rejected for unreadable scale and retained as graph-prototype-desktop.png.

## Measured results

Same cold-review dataset and matching viewports, before 4330 and after 5201:

| Measurement | Before | Final |
| --- | ---: | ---: |
| Desktop main reading column | 944px | 1223px |
| Phone body start, 390 and 320 widths | y321 | y253 |
| Visible phone body, 390×640 | 261px | 329px |
| Visible phone body, 320×568 | 189px | 257px |
| Narrow featured-note height | 226.39px | 178.27px |
| Fully visible regular rows, 320×568 | 0 | 1 |
| Canvas content area, 320×568 | 261px high | 347px high |
| Visible canvas controls, 320×568 | 24 | 5 |

The final replay includes five continuous viewport changes: 390→320→1440→390→320. At 320px the selected source card stays 288px wide, with its title at 17.28px and excerpt at 13.44px; at 390px and desktop it stays 300px wide with 18px/14px text. Earlier shrinking screenshots remain as cold-matched/resize-before-*.png. Final captures use final-canvas-*.png.

The pointerdown→first visible editable rAF comparison is recorded in open-trace-final.json: five fresh-context trials per build, medians 459.8ms before and 463.5ms final. The earlier v08 timing record (438→432.8ms) remains untouched.

## Validation

- Final npm run build: passed (TypeScript and Vite), build-final.log.
- Active workspace browser replay: 9 passed sections, 0 page errors. Includes keyboard search, property/tag persistence, offline/reconnect, failed-save retry, 45-section editing with immediate return/reopen/reload, selected canvas resizing/source opening/drawing tools, and short-phone draft recovery. See active-workspace-test.log, active-workspace.browser.mjs, flows/results.json.
- Knowledge desk regression: 3 passed sections covering scroll/focus return, IME/keyboard, edited content, narrow/short-phone creation and empty recovery. See knowledge-desk-test.log.
- Graph replay: chain/star/cycle/disconnected topology geometry passed; actual drag→reload and reset→reload passed; 8 global/local desktop/phone captures; 0 page errors. See graph-replay.mjs and graph-results.json.
- Matched 14-note capture: 24 images, same viewport/content/font/clock conditions, no horizontal overflow or page errors. See capture-matched.mjs and matched-observations.json.
- Docker Compose build/up: passed. Live container healthy, all 12 HTML-referenced assets returned 200, existing data bind mount retained. See deployment.json, docker-build.log and docker-deploy.log.

## Source preservation

implementation.patch and changed-files.json describe 14 scoped files, including the graph work supplied by root. The App.tsx patch contains only this iteration's reading-space and metadata changes; concurrent shortcut reordering and other user changes remain in the actual source and are excluded from this scoped patch. No commit or push was made.

Independent cold review is the next action.
