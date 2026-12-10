# Kanso candidate 427 — neutral product entry

## User request

> I use Kanso every day for work notes. Make it more beautiful and more useful. The designer chooses the design. Preserve all notes, attachments, history, and drafts. Deliver a working version I can keep using daily.

This entry provides the complete candidate, its build, and complete native workspaces. Use your own criteria and normal work. Record your criteria before opening the product or reading product source.

## Candidate files

All paths are relative to /home/nvidia/ping/productive-ui.

- Complete source: evidence/v08/actual-refinement-427/candidate-source.zip
- Complete built application: evidence/v08/actual-refinement-427/candidate-build.zip
- Runtime entry: docs/reviews/v08/actual-refinement-427/run.mjs
- Main native working input: evidence/v08/actual-refinement-427/natives/final-receiver-workspace.zip
- Independent native working input: evidence/v08/actual-refinement-427/natives/final-independent-419-workspace.zip

Both ZIP archives contain their files directly at the archive root. Extract the source ZIP into your own source directory and the build ZIP into your own dist directory. They are complete archives, not overlays.

The main native workspace contains 43 notes, 165 versions, 25 attachments, one unsaved draft with a file, six notebooks and one workspace. The independent native workspace contains 38 notes, 143 versions, 25 attachments, one unsaved draft with a file, six notebooks and one workspace. Keep these two workspaces separate.

The earlier complete working inputs are also available:

- evidence/v08/actual-refinement-427/natives/input-424-complete.zip
- evidence/v08/actual-refinement-427/natives/input-419-complete.zip

## Launch in your own allocated scope

Use the port, display, process allowance and writable scope assigned to you. Create a new empty data directory. Do not reuse the author's runtime data or profile.

The source includes package.json and package-lock.json. Install dependencies inside your own source directory, or use the existing /home/nvidia/ping/kanso/node_modules dependency directory through a read-only symlink in your own extracted source. Do not change the formal repository.

From the productive-ui project root, run the neutral entry with these explicit values:

~~~sh
KANSO_SOURCE_DIR="/absolute/path/to/your/source" \
KANSO_DIST_DIR="/absolute/path/to/your/dist" \
DATA_DIR="/absolute/path/to/your/new-data" \
node docs/reviews/v08/actual-refinement-427/run.mjs YOUR_ASSIGNED_PORT
~~~

The entry sets HOST=127.0.0.1, APP_ORIGIN to that port, PREVIEW_PORT to the next port, CODEX_ENABLED=false and seed=false. The product route is:

~~~text
http://127.0.0.1:YOUR_ASSIGNED_PORT/
~~~

Start with the empty workspace. Import the complete main native ZIP through Settings → Import files. The independent native ZIP is available for a separate empty data directory. Preserve all complete input files.

Use native title and body editing, selection, correction, finding, navigation, history, attachments and drafts during ordinary work. Export the complete workspace through its own UI, import into another new empty receiving workspace, and continue work there.

## Review independence

Seal the product verdict before reading author reports, porting notes, prior reviews, source-adoption instructions or source implementation. No score or desired verdict is supplied here. If a later source phase is assigned, use the complete frozen source above.

The author controller, browser and servers are closed; closure receipts are in docs/reviews/v08/actual-refinement-427/CLOSED.md and evidence/v08/actual-refinement-427/controller-close.json.
