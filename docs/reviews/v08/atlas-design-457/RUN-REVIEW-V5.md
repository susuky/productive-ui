# Runnable baseline 447 / A / B review

Use project /home/nvidia/ping/productive-ui. The three views below use the exact same complete native file:

.artifacts/atlas-design-457/handoff/natives/40-author-complete.atlas

It contains 409 records, seven original media files, one plan draft and ten session-note drafts. This file preserves the active 10/10 recorded session; its primary action is Review workout. The separate 441-30-main-after-work.atlas input reproduces the 3/5 active frames.

## Launch mapping

| View | Dist | Backend source | New state | Suggested port |
| --- | --- | --- | --- | --- |
| Baseline 447 | .artifacts/actual-refinement-447/next/atlas-dist | .artifacts/actual-refinement-447/next/atlas-source | .artifacts/atlas-design-457/reviewer460/baseline | 30210 |
| A | .artifacts/atlas-design-457/a/dist | .artifacts/atlas-design-457/a/source | .artifacts/atlas-design-457/reviewer460/a | 30211 |
| B | .artifacts/atlas-design-457/b/dist | .artifacts/atlas-design-457/b/source | .artifacts/atlas-design-457/reviewer460/b | 30212 |

Start them as tracked children of the reviewer’s one owned controller, after checking its chosen ports are free. The existing launcher takes the following exact arguments. Its stdout and access-private.json contain local credentials; route stdout to the reviewer’s private state log.

Baseline command, cwd /home/nvidia/ping/productive-ui:

```sh
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.22.1/bin/node python3 .artifacts/actual-refinement-447/handoff/launch-atlas.py --dist /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-447/next/atlas-dist --backend-root /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-447/next/atlas-source --state /home/nvidia/ping/productive-ui/.artifacts/atlas-design-457/reviewer460/baseline --port 30210
```

A command:

```sh
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.22.1/bin/node python3 .artifacts/actual-refinement-447/handoff/launch-atlas.py --dist /home/nvidia/ping/productive-ui/.artifacts/atlas-design-457/a/dist --backend-root /home/nvidia/ping/productive-ui/.artifacts/atlas-design-457/a/source --state /home/nvidia/ping/productive-ui/.artifacts/atlas-design-457/reviewer460/a --port 30211
```

B command:

```sh
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.22.1/bin/node python3 .artifacts/actual-refinement-447/handoff/launch-atlas.py --dist /home/nvidia/ping/productive-ui/.artifacts/atlas-design-457/b/dist --backend-root /home/nvidia/ping/productive-ui/.artifacts/atlas-design-457/b/source --state /home/nvidia/ping/productive-ui/.artifacts/atlas-design-457/reviewer460/b --port 30212
```

## Native import in each view

Use one Chromium instance with a separate fresh browser context for each runtime. Cookies share a host across ports; one shared context changes the other runtimes’ login. Restore the original .atlas file through the product UI in every context; the earlier storageState IndexedDB migration is not part of this handoff.

1. Open the selected local port. Sign in with a fresh local account name and that runtime’s generated access code.
2. Open 匯入既有紀錄, then 從完整備份還原. Choose 40-author-complete.atlas.
3. Confirm the native restore. Wait for 409/409 records, 7/7 original attachments, 11/11 unfinished drafts and “All restore steps complete · 100%”.
4. Reload and wait for Synced. Today is /#/, Plans is /#/plans.
5. Compare at 1440×900, 390×844 and 320×568. All three views now use the same full native input, including long notes and media.

For the active 3/5 comparison, use a separate fresh context and empty local account for each runtime and import 441-30-main-after-work.atlas. Keep this state separate from the complete40 comparison.

## Rebuild A or B from the overlay

Copy the frozen447 complete source into an isolated destination, retain its locked dependencies, and overlay the nine files in handoff/{a,b}/source-overlay. Each overlay includes the original two TTF assets and both OFL license texts. The exact text operations are FINAL-A-PATCH.json and FINAL-B-PATCH.json.

With cwd set to the chosen complete source:

```sh
/home/nvidia/.nvm/versions/node/v24.22.1/bin/node node_modules/typescript/bin/tsc --noEmit
/home/nvidia/.nvm/versions/node/v24.22.1/bin/node node_modules/vite/bin/vite.js build --config apps/web/vite.config.ts
```

The build output is apps/web/dist. Pass that absolute directory to the launcher’s --dist option. The preserved a/dist and b/dist directories are the actual final build copies used for frames-v5. The original baseline dist is retained separately and is never overlaid.

Native outputs named *-after-work.atlas contain the subsequent saved-work exercises; use the two original input files above for matched visual comparison.
