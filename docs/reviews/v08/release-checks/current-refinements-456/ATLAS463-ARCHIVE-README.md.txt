# Training Atlas 463 native handoff — v5

## Contents

- `overlay/a` and `overlay/b`: exact source overlays over the original complete Training Atlas 447 native source.
- `natives`: untouched matched inputs plus authored and independently continued complete native workspaces.
- `evidence`: actual final frames, source association, normal builds, measured workflow/native results and preserved first-failure reports.
- `docs`: neutral visual review entry and operated handoff/author reasoning.
- `public-manifest.json`: explicit package file list, source paths and byte sizes.

Seal the first visual judgment from the eighteen final frames before reading authored judgment or operation results. Both candidates preserve the complete working native app.

## Replay the source overlay

The base is `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-447/next/atlas-source`. Copy that source to a new destination, excluding `node_modules`, `dist`, `.git` and `.DS_Store`. Copy the selected `overlay/a/` or `overlay/b/` contents into the destination. Provide the project's existing dependency installation there, then run from that destination:

```sh
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build --config apps/web/vite.config.ts
```

The ordinary build is produced in `apps/web/dist`. The actual B replay is already available at `.artifacts/atlas-design-463/handoff/replay/source` with its separately copied `replay/dist`. It passed both commands, and the recipient operated that exact replay build. `minimal-overlay-replay.json` records the source comparison and results.

Use the existing native launcher for an isolated account and port. In this repository it is `.artifacts/actual-refinement-447/handoff/launch-atlas.py`, with `--dist`, `--backend-root`, `--state` and `--port` arguments. Runtime access material remains local to the created state directory. Restore a selected `.atlas` file through the ordinary Import existing records → Restore from a full backup UI. Choose separate empty accounts for the original complete and active inputs.

## Native file guide

- `40-original-complete.atlas`: untouched 409 records, 7 media, 1 plan draft and 10 session-note drafts; 10/10 sets recorded, Review workout.
- `441-original-active.atlas`: untouched same complete data counts; 3/5 sets recorded, actual next Bench set 40.5 kg × 8.
- `463-main-after-work.atlas`: corrected Bench set 40/7/8 and saved complete plan draft; 410 records, 7 media, 10 session-note drafts.
- `463-recipient-after-continuation.atlas`: the same complete workspace independently restored and its 10/10 workout explicitly finished.
- `463-custom-layout.atlas`: native customized overview ordering saved; 410 records, 7 media, 11 drafts.
- `463-recipient-custom.atlas`: independently restored custom workspace with the same order and complete data.

No sample replacement data is used. All original exercise media, titles, long notes and chart values remain. The portable package contains no runtime credentials or private server logs.

Additional benchmark natives: `463-active-after-next-set.atlas` and `457-baseline-after-next-set.atlas` retain the real 3/5 → 4/5 operation. `first-failure-rapid-after.atlas` preserves the wrong 40/8/8 state from the reproduced rapid-input failure before correction. These are evidence workspaces.
