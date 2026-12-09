# Kanso 335 — reviewer entry

This entry identifies the candidate, complete native input, and isolated start/build procedure. Establish your own criteria and record your first impressions before reading any construction reports.

## Candidate and input

Project root: /home/nvidia/ping/productive-ui

- Complete source, built application, and launch tools: .artifacts/actual-refinement-335/frozen/kanso335-source-dist.tar.gz
- Primary native workspace: evidence/v08/actual-refinement-335/frozen-input/kanso-original-workspace.zip
- Original standalone source files accompanying the workspace: evidence/v08/actual-refinement-335/frozen-input/originals/
- The primary workspace contains 14 complete notes, 6 notebooks, 3 relations, 26 versions, 10 attachments, and an unfinished capture draft with its original file. Import the entire ZIP using the application’s Settings → Import file interface.

Use a new private state directory and Chrome profile. The formal /home/nvidia/ping/kanso and /home/nvidia/ping/training-atlas directories are read-only dependency/reference locations. Keep the candidate archive and its input files read-only, and extract the candidate into your own task directory.

## Extract and run

Choose your task’s allocated app port and a separate preview port. Replace the four variables below with paths and ports owned by your task.

~~~sh
REVIEW_ROOT=/absolute/path/to/your-task/candidate
REVIEW_STATE=/absolute/path/to/your-task/state
REVIEW_PORT=YOUR_APP_PORT
REVIEW_PREVIEW_PORT=YOUR_PREVIEW_PORT

mkdir -p "$REVIEW_ROOT"
tar -xzf /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-335/frozen/kanso335-source-dist.tar.gz -C "$REVIEW_ROOT"
ln -s /home/nvidia/ping/kanso/node_modules "$REVIEW_ROOT/kanso-source/node_modules"

DATA_DIR="$REVIEW_STATE" \
KANSO_DIST_DIR="$REVIEW_ROOT/kanso-dist" \
PORT="$REVIEW_PORT" \
PREVIEW_PORT="$REVIEW_PREVIEW_PORT" \
HOST=127.0.0.1 \
APP_ORIGIN="http://127.0.0.1:$REVIEW_PORT" \
CODEX_ENABLED=false \
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node \
"$REVIEW_ROOT/review-tools/launch-kanso.mjs" "$REVIEW_ROOT/kanso-source"
~~~

Open http://127.0.0.1:YOUR_APP_PORT in the private Chrome profile. The launcher uses seed:false and writes runtime data only to REVIEW_STATE. Complete any local workspace access prompt through the actual UI before starting a public trace; keep access codes and session details private.

The launch process handles SIGTERM/SIGINT and closes its runtime. Preserve normal exit and closed-port observations when finishing.

## Build the extracted source

The archive includes the built application. To rebuild your extracted copy, use its supplied portable configuration:

~~~sh
cd "$REVIEW_ROOT/kanso-source"
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node \
node_modules/typescript/bin/tsc --noEmit
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node \
node_modules/vite/bin/vite.js build \
--config "$REVIEW_ROOT/vite-owned.config.mts" \
--configLoader native
~~~

The supplied configuration derives its root, output directory, and Vite cache directory from the extracted location. Do not run build commands inside either formal application directory.

## Complete input

Use the ZIP directly in the application’s native file chooser. Do not replace it with a subset or reconstructed sample. The standalone originals are available for opening, comparing actual downloaded bytes, or attaching an original file during new work. The ZIP also carries document CRDT data, versions, aliases, relations, settings, and the unfinished draft.

The reader can navigate, search, edit, open versions, open and download original attachments, and export the workspace through the application UI. Record observed behavior and complete business data directly.

A separate native file, evidence/v08/actual-refinement-335/frozen-input/kanso328-complete-workspace.zip, contains the continued workspace with two additional complete documents. The primary original workspace above is the unchanged common input.
