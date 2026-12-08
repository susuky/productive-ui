# Source and build linkage — candidate 278

## Ownership

Both complete application sources were copied from the frozen Productive UI 262 candidate into `.artifacts/actual-refinement-278/atlas-source` and `kanso-source`. The unchanged 262 frontends are retained as `atlas-before-dist` and `kanso-before-dist`. No formal application repository, canonical Productive UI file, predecessor evidence, Git state, or shared runtime was modified.

The change set contains 16 files: ten Atlas files and six Kanso files. Exact paths, original preimages, overlays, and byte sizes are in `source-map.json` and `source-map.tsv`. Preimages are under `evidence/v08/actual-refinement-278/preimages`; overlays are under `.artifacts/actual-refinement-278/overlay`.

## Built frontend linkage

| Product | Source root | Final output | Final successful build receipt |
| --- | --- | --- | --- |
| Atlas | `atlas-source` | `atlas-dist` | `evidence/v08/actual-refinement-278/build-eighth-results.json` |
| Kanso | `kanso-source` | `kanso-dist` | `evidence/v08/actual-refinement-278/build-third-results.json` |

`build-private.py` ran TypeScript with `--noEmit`, then Vite with `--configLoader native`. The two adjacent native Vite configuration files import only their owned source configurations. Atlas output is selected through `ATLAS_WEB_OUT_DIR`; Kanso output is explicit in its private configuration. Cache directories, TMPDIR, XDG cache, and build output are all owned by 278.

Installed dependencies were shared read-only through source-local node_modules links. The source/backend import assertions and initial link inventory are retained in `evidence/v08/actual-refinement-278/initial-source-map.json` and the build script. Atlas source and output exercise media reference the immutable Productive UI 248 media directory during development. The standalone Atlas archive includes those media bytes and rewrites its source public-media link to the included `atlas-dist/exercise-media`.

Native final evidence was captured from these output directories, with independently launched backend sources and private databases. Each launcher receives an explicit source root; frontend and backend application imports stay inside the owned copy. Runtime authentication and data were never included in the source archives.

## Patch application

Apply `atlas.patch` at a new independent Atlas source root and `kanso.patch` at a new independent Kanso source root using `patch -p1`. `278-scoped.patch` instead uses the combined `atlas-source/` and `kanso-source/` prefixes.

The package operation dry-ran and applied both patches to thin copies of the preimages, then compared every resulting file directly with the overlay. All 16 matched. Receipts: `evidence/v08/actual-refinement-278/patch-check.log` and `patch-check.json`.

For a rebuild in another copy, copy the native Vite configuration into that task and change its owned source/cache/output paths. Preserve `--configLoader native` and keep all outputs outside installed dependency directories. The supplied frontends can be reviewed directly with the runtime launchers.

## Frozen archives

`evidence/v08/actual-refinement-278/frozen-package-receipt.json` records archive names, sizes, and member counts. The archives contain source, built frontend, and launchers; dependencies, runtime state, secrets, profiles, and databases are excluded. The large Atlas archive contains the complete exercise artwork collection.

No new hashes or checksums were generated. Native backup formats remain the applications' existing formats.
