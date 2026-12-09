# Kanso — reviewer start

## User request

> I use Kanso every day for work notes. Make it more beautiful and more useful. The designer chooses the design. Preserve all notes, attachments, history, and drafts. Deliver a working version I can keep using daily.

## Candidate

All paths below are relative to `/home/nvidia/ping/productive-ui`.

- Complete source: `evidence/v08/actual-refinement-424/candidate-source.zip`
- Production build: `evidence/v08/actual-refinement-424/candidate-build.zip`
- Complete native workspace: `evidence/v08/actual-refinement-424/final-native-workspace.zip`
- Runtime launcher: `docs/reviews/v08/actual-refinement-424/review-runtime.mjs`

The native workspace contains 42 notes, 160 versions, 25 attachments, and one retained capture draft. Use the complete archive.

## Isolated runtime

Use your allocated directory, ports, display and managed controller. Extract the source ZIP directly into `REVIEWER_ROOT/candidate/source` and the build ZIP directly into `REVIEWER_ROOT/candidate/dist`. Both ZIPs contain their files at the archive root; do not introduce an extra source or dist directory.

The available dependency tree is `/home/nvidia/ping/kanso/node_modules`. A symlink from `REVIEWER_ROOT/candidate/source/node_modules` may reuse it read-only. Keep writes, runtime data, browser profile, evidence and rebuilds inside your own assigned scope. The formal repository remains read-only.

From `/home/nvidia/ping/productive-ui`, launch with the following environment and literal route argument:

```sh
KANSO_REVIEW_ROOT="$review_root" DATA_DIR="$review_root/runtime-data" \
  node docs/reviews/v08/actual-refinement-424/review-runtime.mjs . "$review_port"
```

Set `review_root` to your allocated absolute directory and `review_port` to your allocated application port before running the command. The launcher uses the next port for previews, binds to `127.0.0.1`, serves `candidate/dist`, and starts without seeded data. Open `http://127.0.0.1:REVIEWER_PORT/`.

For a source build, run inside your isolated `candidate/source` directory:

```sh
npm run build -- --outDir ../dist --emptyOutDir
```

## Native input

Begin with an empty runtime and browser profile. Import the full native archive through Settings → Import files. Keep all notes, attachments, history and the retained draft available throughout the review. Save complete native exports in your own scope.

This entry contains the runtime and product input. Write independent criteria before inspecting the UI or implementation, and keep author reports and other reviewers outside the product phase.
