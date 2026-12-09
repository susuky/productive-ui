# Phase 2 complete replay

Start with [NEUTRAL-START.md](NEUTRAL-START.md) for a fresh product review. This document maps the recorded source, inputs, outputs and operations.

## Result files

- criteria-sealed.json — adoption criteria fixed before reading and using the candidate.
- firstlook-and-choice-sealed.json — the original first impression and composition choice.
- product-score-sealed.json / product-report-sealed.md — the operated Soundings product result, sealed before alternatives.
- adoption-score-sealed.json / adoption-report-sealed.md — the final Skill preference and independent adoption answers.
- official-sources-read.md — every official source file/range used in the comparison.
- evidence/v08/kanso-cold-361/phase2/first-failures-index.json — original failures and their later evidence.

The existing Phase 1 archive is separate and unchanged:
.artifacts/kanso-cold-361/phase1-complete-replay.tar.gz

## Exact source and complete inputs

The unique candidate is retained under .artifacts/kanso-cold-361/phase2-skill-used/. All 60 files match the supplied candidate by direct byte comparison; see unique-skill-direct-bytes.json.

The complete final executable app is .artifacts/kanso-cold-361/phase2-soundings-final-source/. It uses Python's standard library and ordinary browser HTML/CSS/JavaScript. No package installation is required to run the app. The frozen directory contains server.py, index.html, style.css, app.js and the complete original day JSON.

The first implementation is retained under .artifacts/kanso-cold-361/phase2-first-build-source/. Source changes and all intermediate code input are in the worker records. The first implementation is not the final reviewed product.

Complete input and authored work:
- evidence/v08/kanso-cold-361/phase2/original-full-day-with-pending.json
- docs/reviews/v08/kanso-cold-361/phase2/authored-work.json
- evidence/v08/kanso-cold-361/phase2/reviewer-entry-copy.md
- docs/reviews/v08/kanso-cold-361/phase2/brief-and-plan.md

The preserved runtime day files are under .artifacts/kanso-cold-361/phase2-soundings/runtime-A/, runtime-C/ and runtime-D/. The browser-specific unfinished text is present in the native download files. Browser profiles and caches were removed after the full output and return checks.

## Ordinary replay

1. Start the original day and a fresh browser using NEUTRAL-START.md. Read each current note, pending note and earlier full note through the UI. Preserve leading/trailing newlines and complete bilingual paragraphs.
2. Make a real correction, Save, switch observations and return. Use saved Undo and Redo with another record edited in between. Leave the evening text unfinished. Reload and continue.
3. Type a phrase with a native keyboard sequence and use native typing Undo/Redo. The original test and final full-value outcomes are retained separately.
4. Start another independent browser profile on the same saved-day service. Read the shared correction, add different work and keep a separate pending draft. Return to the first browser and read both its shared saved state and its own pending text.
5. Attempt competing saved corrections. Read the complete other correction, retain the attempted local text and compose a meaningful combination.
6. Stop the actual owned day server. Attempt Save and Download, retain the full input, restart the service, reload and retry. This sample's recovery test concerns an unavailable shared server; its product review makes no offline-operation claim.
7. Download the complete day from browser A.
8. Start a new empty recipient C runtime/profile. Download and inspect zero records/history/drafts, then import A's complete native file through the UI. Download it again and compare the whole JSON values and actual bytes. Read all current/history/draft values through the UI.
9. Author a useful new paragraph in recipient C, Save, reload and download. This is the real work between the two restores.
10. Start a second new empty recipient D runtime/profile on another allowed port, prove zero by native Download, import C's new file through the UI, download again and compare full values and bytes. Read all complete text versions.
11. Close the whole original browser process, record its disappearance and reopen the same profile from about:blank. Read the complete unfinished draft and compare the full before/after native values and bytes.
12. Inspect the same full content at 1440 × 900, 390 × 844 and 320 × 740, both text-enlargement modes, and genuine Chrome 200%. Exercise keyboard, touch, sticky controls and the history dialog. Inspect the painted captures as well as the metrics.

These are the recorded original native files:
- downloads/handover-A.json
- downloads/recipient-C-zero.json
- downloads/recipient-C-restored.json
- downloads/handover-C-with-new-work.json
- downloads/recipient-D-zero.json
- downloads/recipient-D-restored-final.json

All paths in this list are below evidence/v08/kanso-cold-361/phase2/.

The two recipient readback directories retain every complete reading and screen:
recipient-C-full-ui/ and recipient-D-full-ui/. Each readback.json includes 27 complete text/control readings covering 3 records and 21 current/earlier versions.

## Browser automation and measured evidence

All original browser action sources are docs/reviews/v08/kanso-cold-361/steps/phase2-*.mjs. Their matching complete stdout/stderr are the phase2-* files directly under evidence/v08/kanso-cold-361/. The full UI reader is docs/reviews/v08/kanso-cold-361/phase2/read-soundings.mjs.

Those scripts preserve the original remote Linux paths and CDP port used during this run. They are an execution record. The neutral app startup above is portable. To replay the recorded scripts, keep or adapt their path constants to the extracted workspace, run Chrome with a dedicated profile/CDP endpoint and use the matching runtime from the recorded process arguments. The log snapshot retains those exact arguments. The browser scripts imported the project's existing Playwright installation read-only. Audit runs also used the existing axe installation read-only.

The original run used only ports 26980–26999 and Xvfb :361. All of its browser, server and Xvfb processes were stopped before the official source comparison.

Key evidence:
- workspace-geometry-complete.json
- final-text-root200.json / final-text-fixed200.json / final-text-phone-fixed200.json
- native-chrome200.json
- touch-keyboard-enlarged.json
- phone200-history-complete.json
- audit-final-default.json / audit-final-edit.json / audit-final-320-edit.json / audit-final-root200-edit.json
- recipient-C-direct-comparison.json / recipient-D-direct-comparison.json
- whole-browser-return-direct-comparison.json
- services-stopped.json / owned-profiles-cache-cleanup.json

The final normal-size screenshots are:
- screens/final-geometry-1440-read.jpg
- screens/final-geometry-1440-edit.jpg
- screens/final-geometry-390-read.jpg
- screens/final-geometry-390-edit.jpg
- screens/final-geometry-320-read.jpg
- screens/final-geometry-320-edit.jpg

The actual Chrome zoom bubble is retained in screens/025-native-chrome-200-ui.jpg. The first repaired phone dialog and its still-clipped native option remain in 028 and 029; the complete final option text is in 030 and 031.

## Official source assessment

Nine official repository archives were downloaded once, without authentication, from the source URLs recorded in official-sources/fetch-complete.json. Complete raw archives and extracted repositories remain in .artifacts/kanso-cold-361/phase2-official-sources/.

The replay package includes the complete files actually read, each repository's license and the exact reading/transport records. This carries every source passage that informed the comparison. The archive manifest identifies this selected-file subset; the workspace retains the complete raw repository downloads.

Source reading is recorded by exact character range, complete file size, URL and time in official-sources/reading-log.jsonl. reading-coverage.json identifies full-file versus selected-section reading. github-web-overviews.json preserves the direct web-open results. No nine-way product build was performed.

## Complete action record and cleanup

phase2/log-snapshot/ contains the worker's complete input/output and owned-process timeline through the packaging boundary, plus Phase 2-only extracts starting at operation 099. Every product operation and source-reading result is included. The original single persistent Python worker is copied into this directory for provenance. Its current packaging command appears in input before its output exists; the package metadata states the exact snapshot boundary.

No source, test or report uses a new hash/checksum/fingerprint mechanism. The content comparisons use complete values and actual bytes.

The services-stopped record shows all owned processes exited, all ports 26980–26999 absent and no Xvfb :361 socket. owned-profiles-cache-cleanup.json lists the eight removed owned profile/cache directories. The source, original input, native output, screenshots and first failures remain.

The worker is closed after packaging; the WebCodex process read is drained to exit code 0 and has_more false. Its actual completion record is reported to the parent with the archive path.
