# Kanso323 — neutral frozen reviewer entry

This entry provides the frozen candidate and complete native inputs for an independent practical product review.

## Candidate

- [Full source and built application archive](../../../../evidence/v08/actual-refinement-323/replay/kanso323-source-dist.tar.gz)
- Absolute archive path: /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-323/frozen/kanso323-source-dist.tar.gz
- Archive contains kanso-source/, kanso-dist/, review-tools/ and vite-owned.config.mts.
- Archive size:49,713,943bytes. Dependencies and .git are excluded.
- Runtime: /home/nvidia/.nvm/versions/node/v24.15.0/bin/node
- Existing dependencies for a read-only link: /home/nvidia/ping/kanso/node_modules

Use a fresh owned extraction, state directory, Chrome profile and assigned ports. Keep the frozen input unchanged. The formal /home/nvidia/ping/kanso and /home/nvidia/ping/training-atlas trees and their running services are permanently read-only. Do not install, build, cache, configure or restart within either formal tree.

## Complete native inputs

Use the entire primary original workspace for the review:

- [Primary original workspace: kanso-fresh-next-edit.zip](../../../../evidence/v08/actual-refinement-323/inputs/kanso-fresh-next-edit.zip)
- Absolute path: /home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-323/inputs/kanso-fresh-next-edit.zip
-269,689bytes;14 notes,6 notebooks,3 relations,24 aliases,26 versions,10 original attachments and one unfinished capture draft with its pending attachment.
- The full copied input directory is /home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-323/inputs/.

An additional complete workspace contains a subsequent fieldwork execution plan and its versions:

- [Complete15-note native workspace](../../../../evidence/v08/actual-refinement-323/downloads/32-native-export3-restored/kanso-workspace-2026-12-08.zip)
- Absolute path: /home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-323/downloads/32-native-export3-restored/kanso-workspace-2026-12-08.zip
-298,345bytes;15 notes,6 notebooks,3 relations,27 aliases,29 versions,10 original attachments and the same unfinished capture draft.

Import one complete workspace into an empty environment through the application's file picker. Use a separate empty environment when examining the additional workspace. Keep the original unfinished draft unfinished. Original native archives and media are the complete files.

## Isolated startup

Set REVIEW_ROOT to a new directory inside your assigned artifact area, and REVIEW_APP_PORT / REVIEW_PREVIEW_PORT to your assigned free ports. Extract into that new directory, then create a dependency link only in the owned source copy.

~~~bash
mkdir -p "$REVIEW_ROOT"
tar -xzf /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-323/frozen/kanso323-source-dist.tar.gz -C "$REVIEW_ROOT"
ln -s /home/nvidia/ping/kanso/node_modules "$REVIEW_ROOT/kanso-source/node_modules"
~~~

Start the supplied local runtime from that owned extraction:

~~~bash
DATA_DIR="$REVIEW_ROOT/state" \
KANSO_DIST_DIR="$REVIEW_ROOT/kanso-dist" \
PORT="$REVIEW_APP_PORT" \
PREVIEW_PORT="$REVIEW_PREVIEW_PORT" \
HOST=127.0.0.1 \
APP_ORIGIN="http://127.0.0.1:$REVIEW_APP_PORT" \
CODEX_ENABLED=false \
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node \
"$REVIEW_ROOT/review-tools/launch-kanso.mjs" "$REVIEW_ROOT/kanso-source"
~~~

Wait for PRIVATE_KANSO_READY, then navigate to http://127.0.0.1:YOUR_ASSIGNED_APP_PORT/. The supplied seed:false local launcher opens an empty workspace. No provider account is needed. Use your own Chrome user-data-dir and assigned CDP port. The initial state has one default empty notebook and no business records.

The built dist is ready to run. If a rebuild is required, the included config resolves source, cache and output relative to its own location. Run TypeScript and Vite from the owned copy:

~~~bash
cd "$REVIEW_ROOT/kanso-source"
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node node_modules/typescript/bin/tsc --noEmit
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node node_modules/vite/bin/vite.js build --config "$REVIEW_ROOT/vite-owned.config.mts" --configLoader native
~~~

## Native navigation

Open 設定, then 匯入檔案, and select the primary original ZIP. Search uses Ctrl+K. The original working document is 河岸修繕工作坊｜十二月計畫. The capture draft is available through the existing 草稿/快速記錄入口. Note operations provide 版本歷史. Settings provide 匯出工作空間 and 離線下載; the offline scope can be set to 完整工作區. Open attachments through their actual note links and retain completed downloads.

## Review procedure and ownership

Before opening the UI, write and seal your own rubric and threshold. Record desktop,390 and320×568 first-glance impressions before reading implementation records, patches, galleries or previous evaluations. Assess daily use, visual/interaction quality and whether a novice can work intuitively. Preserve initial failures and subsequent recovery observations separately.

Use the full original notes, relations, versions, pending work and media. Perform actual new work, whole-note reading, keyboard/touch interactions and original-file downloads. Observe actual paint/focus at1440,390,320, enlarged text/spacing and native Chrome zoom. Retain actual navigator.onLine values during any cold/offline work. Use completed native exports for empty-environment restores and compare full business values and original bytes separately from archive ownership metadata.

Record the process IDs and assigned ports you start. Close the whole owned Chrome process and runtime, drain their outputs and retain the exit receipts. For the supplied runtime, SIGTERM/SIGINT emits PRIVATE_KANSO_CLOSED and exits. For a CDP-connected Chrome, Browser.close closes the browser process. All inputs above remain frozen.
