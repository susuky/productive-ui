# Observed verification

## Final outcomes

| Replay | Result | Evidence |
| --- | --- | --- |
| Main task | 20 task scenarios completed; 0 browser errors | run-08/results.json |
| Neighboring actions | 10 scenarios completed; 0 browser errors | adjacent-04/results.json |
| Operated-state audits | 7 reports, 0 findings, 0 manual paint flags | run-08/ and adjacent-04/ |
| Standalone rendered audit | Desktop default and 390 × 480 active view at 2× text | cli-desktop.json; cli-phone-active-text200.json |
| Syntax | app.js and sw.js checked with Node | release-gates.json |
| Repository check | Actual command output and outcome retained | release-root-check-output.log; release-gates.json |
| Final capture | Chromium 159.0.8154.6; 3 owned contexts closed | release/capture.json |

Paths in this document are relative to evidence/v08/plain-brief-photo-initial/ unless a repository path is written.

## Main task replay

The browser creates a new job named “北海岸・兩代人的週年家族紀錄｜2026 冬日補拍與相冊交付”, fills in the client, deadline and substantial authored notes, selects two real image files, and records substantial photo-specific feedback. It closes and restores a draft, reloads saved work, resolves and reopens feedback, prepares a delivery containing one selected image, downloads the HTML file, opens that actual file and downloads its embedded original image.

The replay then records delivery, changes project progress, searches and changes sort order, archives and restores the job, modifies a sample job and adds a new real child note, removes untouched examples, exports the actual result and imports it in a fresh phone context. Authored records, notes, original images and delivery scope are inspected in the downloaded JSON and reopened interface.

An IndexedDB put call is made to throw once at the real persistence boundary. The form shows the error and retains input, then the same visible Retry action saves it. The main replay also exercises keyboard entry, Escape focus return, IME composition, 390 × 480, 320 × 568, 844 × 390 orientation, and first-user-write offline followed by an offline reload.

## Adjacent actions

The separate replay imports the actual downloaded backup, edits a delivery and opens its real local image link, removes a photo while retaining the existing delivery snapshot, downloads that retained delivery and undoes removal. It edits feedback, operates tabs with ArrowRight and Home, restores a project through the archive filter, reads the original long note, rejects an empty delivery and malformed import, then repeats failed-save recovery with touch input on a short phone.

## Text enlargement and geometry

Text enlargement changes the root font from 16 px to 32 px, independently of page zoom. Rem-based labels, titles, controls and reading text therefore enlarge by 2×; the reports include their actual computed font sizes. Long text wraps and required actions are operated after explicit scrolling where the content exceeds the viewport.

At 1440 × 1000, the project-list workspace is 323 × 460 px, begins at y=208, and contains all four sample records fully within its clipping bounds. All 25 sampled pointer positions are reachable. Page horizontal overflow is 0.

At 390 × 480 in the failed-save state, Retry and Cancel are both 42 px high, at y=403. Both are fully inside the clipped dialog and each receives 25/25 sampled pointer hits. The retained message occupies its own footer space and Retry is then tapped successfully. The matching screenshot is adjacent-04/short-touch-failure.png.

These are clipped DOM geometry and sampled pointer-reachability measurements from the frozen skill's measureWorkspace function. Screenshots provide the painted-state evidence.

## Actual outputs

- run-08/downloads/family-delivery.html — downloaded, opened in the browser, and used to download its original image.
- run-08/downloads/authored-backup.json — downloaded through the app, inspected, and imported through visible controls.
- run-08/downloads/original-photo.jpg — downloaded from the photo viewer.
- run-08/downloads/delivery-original.jpg — downloaded from the standalone delivery page.
- adjacent-04/delivery-after-photo-removal.html — a retained delivery snapshot after the source photo was removed.
- release/ — final desktop, phone-list, photo and feedback screenshots.
- alternative-*.png — both visual alternatives at normal size, phone size, active phone state and thumbnail size.

## Attempts and concrete repairs

Every original browser attempt remains in run-01 through run-08 and adjacent-01 through adjacent-04. Their actual outputs, stack traces and failure screenshots are retained.

Observed product repairs: explicit accessible names for selectors and populated textareas; synchronous initial form focus; stronger search-placeholder contrast; readable secondary text; inline long-note disclosure; shorter date formatting; larger checkbox and link targets; and a dialog whose fields scroll while its header and footer remain visible.

Test-harness corrections are recorded separately: scoping assertions to the active pane, waiting for acknowledged writes before inspecting or reloading, recording offscreen controls before scrolling, and checking the actual authored note rather than an arbitrary length threshold. No prior attempt was relabeled as passing.

The repository gate initially encountered README links before VALIDATION.md and FREEZE.json had been written. That output is preserved in final-gate-3-output.log; the completed-document replay is recorded in release-root-check-output.log.

## First delivery

FREEZE.json in docs/studies/plain-brief-photo/initial/ records the exact first-delivery freeze time and the full setup-to-freeze interval. This includes setup errors, implementation, all attempts, rendering, repairs and documentation. External review begins after that freeze.
