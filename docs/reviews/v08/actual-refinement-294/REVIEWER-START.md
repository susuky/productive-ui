# Actual refinement 294 — reviewer start

## Review boundary

Evaluate the candidate from its frozen archives and complete supplied native inputs. Use an independently owned task, source/runtime copy, browser profile, evidence directory and port range. The formal Training Atlas and Kanso trees and the sealed 278/287/294 materials are read only. Write review results in your own scope.

Read SOURCE-BUILD-LINKAGE.md for the artifact map and launch requirements. The implementation notes and producer observations can be read after recording your own findings. No score target is attached to this handoff.

## Frozen candidate

- `.artifacts/actual-refinement-294/frozen/atlas294-source-dist.tar.gz`
- `.artifacts/actual-refinement-294/frozen/kanso294-source-dist.tar.gz`

Extract into your own scope. The archives contain complete source, built assets, exercise media and private runtime launchers. Link installed dependencies read only in your extracted source copy if needed. Start the supplied dist with your copied backend source; no rebuild is required for a cold review.

Atlas launcher: use `/home/nvidia/ping/markword/.venv/bin/python` with `review-tools/launch-atlas.py`, passing `--backend-root`, `--dist`, `--state` and `--port` paths owned by your review.

Kanso launcher: use `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node` with `review-tools/launch-kanso.mjs` and the copied source path. Set DATA_DIR, KANSO_DIST_DIR, PORT, PREVIEW_PORT, HOST=127.0.0.1, APP_ORIGIN and CODEX_ENABLED=false to owned values.

## Complete original inputs

Import through the product interfaces:

- `evidence/v08/actual-refinement-294/inputs/atlas-fresh-submitted-next-edit.atlas`
- `evidence/v08/actual-refinement-294/inputs/kanso-fresh-next-edit.zip`

The Atlas input contains 108 records, three original media files, the original full plan-form draft and the unfinished Lower A session. The Kanso input contains 14 full notes, ten original note attachments, an unfinished capture draft and its original file. Keep the full titles and all paragraphs. The earlier complete archives are retained in the same inputs folder.

## Product tasks

Open Today and continue the existing Lower A session. Compare the active card count with the actual session. Edit a planned weight and save it, reload, then log a set. Observe the progress, available completion action and the original pending work. Use existing original-media workouts to find and download their original files. Inspect the session/exercise/set ownership in the inventory.

Open 河岸修繕工作坊｜十二月計畫 and read its full text. Use keyboard search for 西側門 and choose among the three colliding titles by the information shown. Open the actual attachment in the selected result. Use local list filtering, clear it, and resume normal list navigation. Open the existing document menu to find save and property controls.

Review matched desktop and phone views at 1440, 390 and 320 physical px. Apply actual text-only 200% with the retained external stylesheet while keeping the CSS viewport and DPR unchanged. Record computed text sizes. Separately test Chrome-native 200% zoom and record effective innerWidth/DPR. Keep the complete original content in both modes.

Close all owned Chrome and server processes, then start a new Chrome process on the same profile. Configure offline on about:blank before the first product navigation, record the pre-navigation state and actual post-navigation network state, and demonstrate an uncached request failing while both servers remain stopped. Continue full existing content and retrieve original files. Preserve all observed outcomes.

Export complete native archives, import those actual downloaded files into another empty backend and new profile, then add a complete new training record and a complete working note with original files. Finish the training record, wait for note save completion, close/restart the entire browser and both servers, and create the final complete native exports. Restore those final downloaded files into a further empty environment and inspect the new records and original media.

## Browser and download procedure

Spawn installed `/usr/bin/google-chrome` separately with `--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --no-first-run --no-default-browser-check`, an owned remote debugging port, an owned user-data-dir and about:blank. Connect Playwright with connectOverCDP using /json/version and the default context.

Configure browser-level Browser.setDownloadBehavior with allow, an absolute owned downloadPath and eventsEnabled=true. Install listeners before native actions. Success requires Browser.downloadProgress state=completed, completed.filePath, and reading the actual file at that path. Capture Chrome stderr from spawn; close with Browser.close and await the process exit.

The sealed 287 launchPersistentContext SIGSEGV evidence remains in its original scope. The separate 293 comparison used standalone Chrome without app-source changes. Do not change export code speculatively.

## Optional completed continuation inputs

The producer's actual final downloaded archives are retained under `evidence/v08/actual-refinement-294/downloads/atlas-final-complete.atlas` and `kanso-final-complete.zip`. These contain the original work plus the completed new records described in NATIVE-RESULTS.md. Use the original inputs above when independently assessing the six UI changes from the same initial content.

## Producer evidence map

- MATCHED-CAPTURES.md and evidence matched-capture-index.json locate original/candidate pairs.
- evidence operations.jsonl and runners/ preserve the exact native sequence and any failed harness steps.
- candidate-text200-matched.json and candidate-native200-matched.json distinguish the two enlargement modes.
- main-native-original-downloads.json records the original attachment downloads.
- whole-cold-offline-first-navigation.json, cold-offline-native-edits.json and cold-offline-originals.json record the cold sequence.
- complete-after-cold-native-exports.json identifies the actual first fresh-restore inputs.
- NATIVE-RESULTS.md and CLEANUP.md contain the completed producer roundtrip and owned-process receipts.

No formal app deployment or restart is part of this candidate.
