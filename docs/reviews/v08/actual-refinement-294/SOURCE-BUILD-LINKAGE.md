# Source and build linkage

## Derivation

Source and original dist were extracted from the sealed 278 archives listed in `docs/reviews/v08/actual-refinement-278/SOURCE-BUILD-LINKAGE.md`. The 287 verdict and replay inputs were read without modification. All implementation, build output and runtime data are inside the owned 294 scopes.

- Candidate source: `.artifacts/actual-refinement-294/atlas-source` and `kanso-source`.
- Original dist for matched captures: `atlas-before-dist` and `kanso-before-dist`.
- Candidate dist: `atlas-dist` and `kanso-dist`.
- Original bytes of changed source files: `evidence/v08/actual-refinement-294/preimages`.
- Reproducible scoped overlays: `atlas-candidate.patch` and `kanso-candidate.patch`. Applying each patch to its owned preimages completed with exit 0; all 14 resulting files are byte-equal to the candidate. Receipt: `evidence/v08/actual-refinement-294/scoped-patch-apply.json`.

## Build

`build-private.py` runs the installed Node at `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node`, TypeScript `--noEmit`, then Vite `build --configLoader native` with these owned native configs. Dependencies are read through node_modules symlinks; cache, temporary files and output are owned by 294. Formal source and dist are read only.

Final Atlas build is round `fourth`; final Kanso build is round `fifth`. Both typecheck and build exited 0. Earlier build rounds and interim images remain in evidence.

## Changed source

- `atlas-source/apps/web/src/pages/Training.tsx`
- `atlas-source/apps/web/src/components/SetLogger.css`
- `atlas-source/apps/web/src/components/TodayOverview.tsx`
- `atlas-source/apps/web/src/components/MediaAttachments.tsx`
- `atlas-source/apps/web/src/components/AtlasVisual.css`
- `atlas-source/apps/web/src/components/TrainingMediaButton.tsx`
- `atlas-source/apps/web/src/styles/shell.css`
- `kanso-source/src/App.tsx`
- `kanso-source/server/search-workflows.mjs`
- `kanso-source/src/lib/types.ts`
- `kanso-source/src/components/RecordProperties.tsx`
- `kanso-source/src/components/CommandPalette.tsx`
- `kanso-source/src/components/NoteTabs.tsx`
- `kanso-source/src/components/active-workspace.css`

## Frozen candidate

Archives contain complete source, final dist and private runtime launchers. Atlas archive includes every original exercise media file. The public media symlink inside the archive points to its sibling archived dist. node_modules is omitted and can be linked read only in a reviewer copy.

- `.artifacts/actual-refinement-294/frozen/atlas294-source-dist.tar.gz`: 1034205492 bytes; 4513 members; 1451 source files; 3009 dist files.
- `.artifacts/actual-refinement-294/frozen/kanso294-source-dist.tar.gz`: 50707068 bytes; 1405 members; 558 source files; 827 dist files.

The archived build configs record the producer paths. A reviewer builds only after copying the source into their own scope and substituting owned output/cache/media paths. The frozen dist and backend source can be launched directly without a build.

## Content linkage

All four supplied native archives are retained under `evidence/v08/actual-refinement-294/inputs`. The main native export after whole cold/offline restart retains all 108 original Atlas record IDs, all original names, all plan-draft business fields, all three original media payloads, all 14 original Kanso notes and texts, ten attachment payloads, the unfinished capture draft and its 86-byte original file, plus the original 26 version files. Native owner remapping changes the draft storage key and ownerId on import; its plan fields, units, entries, notes and source IDs remain equal.

Native Create backup / Export workspace implementations are unchanged. Browser launch/connection uses separate installed Chrome spawn and connectOverCDP. Download success requires completed.filePath and actual disk reads.

## Final continuation and cleanup

The frozen candidate was used for both fresh restore rounds and the new complete records. `evidence/v08/actual-refinement-294/final-native-proof.json` records the final native readback. The final downloaded continuation inputs are `downloads/atlas-final-complete.atlas` (226640 bytes) and `downloads/kanso-final-complete.zip` (303796 bytes), relative to the evidence scope. Their complete business data is recorded in `final-complete-business-retention.json` and `new-complete-business-proof.json`. NATIVE-RESULTS.md describes all archive and metadata comparisons. CLEANUP.md and `owned-cleanup.json` record process shutdown, controller exit and owned-port release.
