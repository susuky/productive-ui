# Atlas36 integration handoff

## Deliverables

| Item | Exact path under /home/nvidia/ping/productive-ui |
| --- | --- |
| Changed paths | docs/reviews/v08/atlas-refinement-36/changed-paths.json |
| Exact unified patch | docs/reviews/v08/atlas-refinement-36/source.patch |
| Source originals and final files | docs/reviews/v08/atlas-refinement-36/source-before/ and source-after/ |
| Current actual preconditions | docs/reviews/v08/atlas-refinement-36/actual-source-preconditions.json |
| Complete artifact inventory | docs/reviews/v08/atlas-refinement-36/MANIFEST.json |
| Report | docs/reviews/v08/atlas-refinement-36/REPORT.md |
| Neutral packet | docs/reviews/v08/atlas-refinement-36/NEUTRAL-OPERATIONS.md |
| Frozen frontend | .artifacts/atlas-refinement-36/dist-frozen/ |
| Complete candidate source | .artifacts/atlas-refinement-36/source/ |
| Original full source | .artifacts/atlas-refinement-36/source-before/ |
| Baseline frontend | .artifacts/atlas-refinement-36/dist-before/ |
| Original fixture / verified final fixture | .artifacts/atlas-refinement-36/fixtures/original.sqlite and verified-final.sqlite |
| Native comparisons and matched images | evidence/v08/atlas-refinement-36/ |

## Source scope

Seven implementation files: TodayOverview.tsx/css; native-route-records.ts; Training.tsx; Nutrition.tsx/css; packages/domain/exercise-catalog.ts. Four existing tests: exercise-localization, native-route-records, training-mobile-hierarchy, training-save-planned.

The patch contains the actual-source before/after text. It applies cleanly to the untouched private baseline. All 11 actual source files matched their originals at seal time. Recheck each original against current actual source, then apply the exact patch while preserving other concurrent files. Do not replace the actual repository with the private copy.

## Validation and deployment

1. Review REPORT.md, the exact patch, and the complete native comparison. The neutral packet is separately usable by a fresh reviewer.
2. Recheck source preconditions and run git apply --check from the actual repository before integration.
3. After integration, run the four focused existing test files and npm run typecheck. The private result is 43/43 and successful typecheck.
4. Build the integrated actual source through its existing Vite build command. Keep its actual package and service configuration. The private frozen frontend is available for comparison.
5. Deploy the frontend through the existing root-owned frontend deployment path. The change uses existing API capabilities. Keep OAuth-only production authentication and current services/database configuration.
6. Verify the integrated frontend and use a separately owned synthetic runtime for fresh-login/native-export replay. The neutral packet includes an isolated launcher.

No production source, database, auth setting, or service was changed by this builder. Both owned ports 19210/19211 and all owned browser contexts are closed. The original and verified final fixture snapshots are frozen; the launcher creates its own copy.
