# Candidate 278 — reviewer start

This entry describes the frozen applications, native fixtures, and isolated launch method. It contains no rating or builder verdict.

## Materials

Repository root: `/home/nvidia/ping/productive-ui`.

| Application | Complete source and frontend archive |
| --- | --- |
| Training Atlas | `.artifacts/actual-refinement-278/frozen/atlas278-source-dist.tar.gz` |
| Kanso | `.artifacts/actual-refinement-278/frozen/kanso278-source-dist.tar.gz` |

Extract each archive into your own Productive UI task directory. Each contains the application's source, built frontend, and its runtime launcher. Runtime state, authentication secrets, browser profiles, installed dependencies, and databases are excluded. Atlas exercise artwork is included in the archive; its source public-media link resolves to the included frontend media.

The corresponding frozen source directories are `.artifacts/actual-refinement-278/atlas-source` and `kanso-source`; built frontends are `atlas-dist` and `kanso-dist`.

## Native starting data

Import through the applications' own file selectors.

| Fixture | Contents |
| --- | --- |
| `evidence/v08/actual-refinement-278/inputs/atlas-fresh-submitted-next-edit.atlas` | 108 records, three original attachments, and an unfinished plan |
| `evidence/v08/actual-refinement-278/inputs/kanso-fresh-next-edit.zip` | 14 notes, ten original note attachments, history, and an unfinished capture with its file |
| `evidence/v08/actual-refinement-278/inputs/atlas-after-review.atlas` | Earlier complete 91-record archive, three attachments; useful as a separate ordinary workspace |
| `evidence/v08/actual-refinement-278/inputs/kanso-after-review.zip` | Earlier complete 12-note workspace with its originals and unfinished capture |

Keep the full original content. Use fresh private runtime and browser-profile directories for each independent workspace.

## Launch in an independent copy

Use ports assigned to your task. Node used for this build was `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node`.

If dependencies are needed, create read-only dependency links **inside your extracted copies**: Atlas source `node_modules` can point to the installed Atlas dependencies, and Kanso source `node_modules` can point to the installed Kanso dependencies. Formal application repositories remain read-only. Both launchers receive your extracted source root and explicit private state paths.

Atlas:

```sh
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.15.0/bin/node python3 review-tools/launch-atlas.py --backend-root /your/copy/atlas-source --dist /your/copy/atlas-dist --state /your/private/atlas --port YOUR_ATLAS_PORT
```

The launcher writes a fresh private `access-private.json` in the state directory. Open the local application, choose the interface language, and sign in with any local review account name and that file's `accessCode`. Keep that file private.

Kanso:

```sh
DATA_DIR=/your/private/kanso KANSO_DIST_DIR=/your/copy/kanso-dist PORT=YOUR_KANSO_PORT PREVIEW_PORT=YOUR_PREVIEW_PORT HOST=127.0.0.1 APP_ORIGIN=http://127.0.0.1:YOUR_KANSO_PORT CODEX_ENABLED=false /home/nvidia/.nvm/versions/node/v24.15.0/bin/node review-tools/launch-kanso.mjs /your/copy/kanso-source
```

Atlas import: Data and settings → Restore from complete backup → Select complete backup → Confirm or resume restore. Remain on the page until its completed status appears. Kanso import: Settings → Import files; the result panel appears after the committed import.

Use your own Chrome process, CDP port, and profile. Browser downloads can be collected with `Browser.setDownloadBehavior` and the matching completed download event. The applications support their own native export and fresh import.

The matched display sizes used for the supplied comparison gallery are 1440×900, 390×844, and 320×740. Enlargement captures use Chrome's native Page zoom setting at 200%, with the physical viewport unchanged.

## Source and build references

`source-map.json` maps each changed file to its original preimage and exact overlay. `atlas.patch` and `kanso.patch` are scoped to their respective application source roots. `SOURCE-BUILD-LINKAGE.md` records the private build configurations and resulting frontends.

The formal `/home/nvidia/ping/training-atlas` and `/home/nvidia/ping/kanso` repositories are read-only references. Run and build only inside your own Productive UI copy, with your own cache/output/state paths. Do not use shared services or another task's runtime.
