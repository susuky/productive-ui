# Atlas40 integration handoff

Ready for root integration. Five production files and one existing test changed.

## Deliverables

| Item | Absolute path |
| --- | --- |
| Precise patch | /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-refinement-40/source.patch |
| Six original files | /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-refinement-40/source-before/ |
| Six final files | /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-refinement-40/source-after/ |
| Path list | /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-refinement-40/changed-paths.json |
| Final source | /home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-40/source/ |
| Tested frozen frontend | /home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-40/dist-frozen/ |
| First candidate build | /home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-40/dist-first-candidate/ |
| First candidate changed source | /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-refinement-40/source-first-candidate/ |
| Deployed baseline frontend | /home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-40/dist-before/ |
| Original fixture | /home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-40/fixtures/original.sqlite |
| Verified final fixture | /home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-40/fixtures/verified-final.sqlite |
| Report | /home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-refinement-40/REPORT.md |
| Evidence | /home/nvidia/ping/productive-ui/evidence/v08/atlas-refinement-40/ |

## Six exact paths

    apps/web/src/lib/nutrition.ts
    apps/web/src/pages/Nutrition.css
    apps/web/src/pages/Nutrition.tsx
    apps/web/src/pages/Training.css
    apps/web/src/pages/Training.tsx
    tests/nutrition-ux-drafts.test.ts

## Integration

Compare those six files under /home/nvidia/ping/training-atlas with source-before. Apply precise patch or copy those six final files individually. Actual-source-preconditions-final.json records matching originals at handoff. Patch passed git apply --check in isolated baseline. Retain unrelated actual-source work.

Use existing release38 deployment path with dist-frozen, or rebuild six-file integration in actual environment. Local fixture authentication belongs to isolated review launchers; production auth/backend settings remain unchanged.

## Verification

Exact commands/results are in evidence/v08/atlas-refinement-40/validation/results.json: 67/67 focused tests, typecheck exit 0, production build exit 0. First candidate 63/66 remains intact, including its source/build and failure logs.

After-native-final.atlas is ID 1b84e0ef-afe7-4ea8-acba-85dbd2c94f4d, snapshot 21, 12 records. Fresh sign-in exports the identical complete bundle. Native-comparison.json contains full strings, every record comparison, intermediate edited set, relationships and expected changes; native-complete-differences.json is the unfiltered difference.

Expected changes: Finish adds recordedAt, active→completed, session revision3→4; third-set actual edit/revert revision2→4; meal Save revision2→3; those records update timestamps. Every final non-session data object equals baseline. IDs/links/full texts/0.75 remain exact.

Start-review-runtime.py accepts a new workspace, free port and optional fixture; --empty is available for independent data. Original/final fixtures include existing native backup storage. All builder browser contexts/runtimes are closed and final outputs drained.
