# Source / build linkage — candidate 262

## Exact inputs and outputs

Atlas starts from `.artifacts/actual-refinement-257/atlas-source` and its frozen distribution. Kanso starts from `.artifacts/actual-integration-255/kanso-source` and its frozen distribution. The independent candidate trees are `.artifacts/actual-refinement-262/atlas-source` and `kanso-source`. The preceding copies are unchanged.

`source-map.json` maps every changed path to its original source, first preimage, candidate, and exact overlay. There are 20 changed files: 10 Atlas production files, one existing Atlas test, and nine Kanso production files. `atlas.patch` and `kanso.patch` apply from each application's source root with `patch -p1`. `candidate.patch` applies from a parent containing `atlas-source/` and `kanso-source/`. Both application patches passed a dry run against the preserved preimages.

The output directories `atlas-dist` and `kanso-dist` were built from those candidate trees. Final records are:

- `evidence/v08/actual-refinement-262/atlas-build-enlargement-results.json`
- `evidence/v08/actual-refinement-262/kanso-build-retry3-results.json`
- `evidence/v08/actual-refinement-262/atlas-targeted-existing-tests-updated.json`
- `evidence/v08/actual-refinement-262/patch-dry-run-results.json`

Both final TypeScript checks and production builds exited 0. The four affected existing Atlas suites passed 38 of 38 tests. The existing session-media test now checks the session passed to the aggregate viewer; its direct exercise and set assertions remain.

## Isolated build method

Build commands execute the installed TypeScript and Vite binaries through the independent source's `node_modules` link. Vite uses `--configLoader native` with the candidate-owned `atlas-vite-native.config.ts` or `kanso-vite-native.config.ts`. Both wrappers import their own copied application configuration and write cache/output paths inside work 262.

Atlas's build stages its three small public files and links the immutable Productive UI exercise media after the build. Its runtime distribution therefore reads complete exercise media from `.artifacts/actual-refinement-248/atlas-dist/exercise-media`. The standalone archive contains those media bytes and converts the source public-media link to the archive-relative `../../../../atlas-dist/exercise-media`.

Backend entry points are the candidate's `atlas-source/scripts/local-server.ts` and `kanso-source/server/index.mjs`. Their application/package imports stay inside the independent source trees. The only formal-application references used in execution are read-only installed dependencies. No build runs in either formal application, and Vite writes no temporary configuration into their dependency trees.

## Frozen archives

`package-candidates.py` writes the overlays, source map, patches, and these complete archives:

| Archive | Bytes | Members | External source / dependency links |
| --- | ---: | ---: | --- |
| `.artifacts/actual-refinement-262/atlas-candidate-source-dist.tar.gz` | 1,035,365,024 | 4,507 | None; one relative media link inside the archive |
| `.artifacts/actual-refinement-262/kanso-candidate-source-dist.tar.gz` | 51,662,048 | 1,401 | None |

Both include a runtime launcher. They exclude installed dependencies, authentication files, private runtime state, databases, environment files, and browser profiles. `evidence/v08/actual-refinement-262/package-results.json` records the package result. Native import fixtures and native continuity exports are separate evidence files listed in `REVIEWER-START.md`.

The native runs use the matching candidate distributions. The preserved `*-before-dist` directories supply the original UI frames. The later baseline import-feedback run uses an owned Kanso source copy with all nine preimages restored, plus the original distribution.
