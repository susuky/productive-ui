# Kanso409 portable application

Start from the [complete public Kanso400 source archive](https://raw.githubusercontent.com/susuky/productive-ui/main/docs/reviews/v08/skill-cold-400/candidate-source.zip). Unpack it in this directory, preserving its `candidate/source` path. This archive contains the complete frontend, server, assets, manifest and lockfile. The four ordinary source files in [candidate](candidate/) are the409 changes; [source.patch](source.patch) records the same changes against400. No source from the author's formal Kanso checkout is required.

## Assemble, build and run

Use Node24.15.0, the version used for this case. Download this directory's `prepare-portable.mjs`, `run-portable.mjs` and four files under `candidate/` along with the400 archive. From this directory:

```bash
unzip candidate-source.zip
node prepare-portable.mjs
cd candidate/source
npm ci
node node_modules/vite/bin/vite.js build --configLoader native --outDir ../dist
cd ../..
node run-portable.mjs 27680 ./runtime
```

The launcher prints the local URL and starts an empty, unseeded application. Use a fresh directory and a free port pair for each independent recipient. Keep the same runtime directory when continuing daily work. The archive already uses a relative Vite cache directory.

## Complete workspaces

Import through Settings → Import workspace:

- [Complete input used for the matched before/after](../../../../evidence/v08/kanso-cold-403/natives/08-recipient-b-final-output.zip):931235bytes;38notes,152versions,25attachments,73aliases,9relationships and1original capture draft.
- [Final complete409 workspace](../../../../evidence/v08/actual-refinement-409/natives/after409-final-whole-workspace.zip):934051bytes;38notes,153versions,25attachments,73aliases,9relationships and that same complete capture draft.

The final workspace includes the actual continued paragraph written at native Chrome200% zoom. All152 original version records and documents,25 original attachment files,73 aliases,9 relationships and the full original draft were retained. [Full comparison](../../../../evidence/v08/actual-refinement-409/33-final-native-results.json) and [case report](REPORT.md) contain the original failures and the successful final checks.

## Evidence scope

The frozen four-file candidate passed its TypeScript check, production build, real UI search and relationship selection, native undo/redo/reload, normal and enlarged320/390px writing controls, and full native export comparison. [Source freeze](../../../../evidence/v08/actual-refinement-409/34-source-frozen.json) records the exact delivered paths.

The separate portable replay unpacked the public400 archive in a fresh directory, applied all four delivered files, ran npm ci (exit0), built in7.793seconds (exit0), served HTTP200 and shut down normally. All four assembled files equal the frozen delivered files. [Portable replay record](../../../../evidence/v08/actual-refinement-409/35-portable-replay.json). The independent403 review of the prior400 candidate remains89.3/100. No new independent score is assigned here.
