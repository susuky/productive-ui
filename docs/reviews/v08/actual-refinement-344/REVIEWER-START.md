# Kanso344 reviewer entry

## Candidate

Frozen source, built app, runtime tools, and build configuration:

`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-344/frozen/kanso344-source-dist-tools-config.tar.gz`

The archive contains `source/`, `dist/`, `tools/`, and `vite-owned.config.mts`. Dependencies are supplied by the installed read-only dependency directory described below.

## Native input

Use the complete native workspace through **設定 → 匯入檔案**:

`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-344/frozen/private/complete-workspace.zip`

This contains 18 complete notes, 52 versions, 12 attachments, 6 notebooks, 3 links, and the original unsaved capture draft with its file. Keep the content and native files complete.

The original workspace is also available in full:

`/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-344/frozen/private/original-workspace-335.zip`

It contains the original 14 notes, 26 versions, 10 attachments, and draft. The ZIP includes `workspace.json`, the complete original attachment bytes, document binaries, version binaries, and draft file. Its attachment manifest maps every original filename to its ZIP path.

## Isolated launch

Choose your own assigned task directory, ports, runtime, and browser profile. Extract the candidate into that directory. Set these shell variables to the paths and ports assigned to your review:

- `KANSO_REVIEW_ROOT`: your own extracted candidate directory.
- `KANSO_REVIEW_PORT`: your assigned application port.
- `KANSO_REVIEW_PREVIEW_PORT`: a second assigned port.

Then run:

```bash
mkdir -p "$KANSO_REVIEW_ROOT/private"
tar -xzf /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-344/frozen/kanso344-source-dist-tools-config.tar.gz -C "$KANSO_REVIEW_ROOT"
ln -s /home/nvidia/ping/kanso/node_modules "$KANSO_REVIEW_ROOT/source/node_modules"
env DATA_DIR="$KANSO_REVIEW_ROOT/runtime" KANSO_DIST_DIR="$KANSO_REVIEW_ROOT/dist" PORT="$KANSO_REVIEW_PORT" PREVIEW_PORT="$KANSO_REVIEW_PREVIEW_PORT" APP_ORIGIN="http://127.0.0.1:$KANSO_REVIEW_PORT" CODEX_ENABLED=false /home/nvidia/.nvm/versions/node/v24.15.0/bin/node "$KANSO_REVIEW_ROOT/tools/launch-kanso.mjs" "$KANSO_REVIEW_ROOT/source" > "$KANSO_REVIEW_ROOT/private/server.log" 2>&1
```

Open `http://127.0.0.1:<your application port>` in your own initially empty browser profile. The runtime starts without seeded notes. The built application supports the normal native import and export controls.

If rebuilding your extracted copy is necessary:

```bash
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node "$KANSO_REVIEW_ROOT/source/node_modules/vite/bin/vite.js" build --config "$KANSO_REVIEW_ROOT/vite-owned.config.mts" --configLoader native
```

The provided config keeps the root, output, and Vite cache within the extracted directory.

## Installed runtime used for this candidate

- Node 24.15.0.
- Chrome 159.0.8154.6: `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`.
- Playwright 1.65.2: `/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs`.
- React 19.3.1; Vite 8.3.8; TypeScript 7.0.2; Yjs 13.6.33; BlockNote 0.57.0.
- Read-only application dependencies: `/home/nvidia/ping/kanso/node_modules`.

All new source edits, cache, output, runtime data, profiles, screenshots, and review files belong in your own task directory. Formal Kanso and Training Atlas installations remain read-only. Keep access and session values in private files.
