# Actual refinement 248 — frontend handoff

Status: candidate work complete. Root owns integration. Durable WebCodex task: `8da09fa00d6c4e4a88b6780719a4d53a`.

## Deliverables and baseline

All paths below begin at `/home/nvidia/ping/productive-ui`. These are actual Atlas/Kanso frontend candidates built against their existing dependencies and unmodified private backend runners.

| Product | Baseline source snapshot | Candidate source | Complete built dist |
|---|---|---|---|
| Training Atlas | `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-241/candidate-source` | `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/atlas-source` | `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/atlas-dist` |
| Kanso | `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-239/kanso-source` | `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/kanso-source` | `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/kanso-dist` |

Baseline dist:
- Atlas: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-241/candidate-dist`
- Kanso: `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-239/kanso-dist`

Exact deployment overlays:
- Atlas: `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/source-overlay/atlas`
- Kanso: `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/source-overlay/kanso`

Before-file copies, corresponding one-for-one to those overlays:
- Atlas: `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/preimages/atlas`
- Kanso: `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/preimages/kanso`

Unified patches:
- `/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-248/atlas.patch`
- `/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-248/kanso.patch`

Both dist directories contain ordinary local files, with no symlinks. Atlas includes the complete existing exercise-media and third-party notices: 3,008 files, 1,047,691,615 bytes. Kanso: 828 files, 68,356,846 bytes. Sources remain thin and use shared dependencies. No actual repo, Git, backend, environment, configuration, database, production process, canonical skill, or sealed244 evidence was changed.

## Nine frontend files

| Product | Overlay-relative file | Change |
|---|---|---|
| Kanso | `src/components/NoteSurface.tsx` | Coalesce scroll persistence into one animation frame while reading; flush when document becomes hidden. Existing per-note scroll/block anchors and explicit-jump precedence remain in place. |
| Kanso | `src/writing-desk.css` | Compact phone document title, heading margins and toolbar padding. Existing controls keep 44 px phone targets. |
| Atlas | `apps/web/src/components/AtlasVisual.css` | Compact phone working header, 44 px Finish in existing command bar, proportional desktop fields with adjacent previous sets. |
| Atlas | `apps/web/src/components/SetLogger.tsx` | Group existing entry content for the desktop columns; open existing previous-set context on a wide initial viewport. |
| Atlas | `apps/web/src/components/TrainingPrescription.tsx` | Existing summary exposes the daily RPE median basis. English label also names Brzycki; existing detail entry remains. |
| Atlas | `apps/web/src/components/StrengthControls.tsx` | Add “Recorded dates” to the existing period selector only where requested by exercise analysis. |
| Atlas | `apps/web/src/components/StrengthChart.tsx` | Daily minimum x-axis interval and avoid duplicate maximum-date tick label in the short recorded span. |
| Atlas | `apps/web/src/pages/ExerciseAnalysis.tsx` | Default unchosen range to the first/last actual exercise dates; preserve explicit period/from/to. Existing labels identify best rep-based 1RM and selected formula. |
| Atlas | `apps/web/src/pages/Training.tsx` | Move Finish to the existing command bar when eligible; preserve existing saveSession call. Remove the redundant saved-only bottom action region. |

The source comparison against the supplied snapshots found exactly these nine changed frontend files. Domain calculations are unchanged.

## Observed changes

| Case | Before | Candidate |
|---|---:|---:|
| Kanso long note at 390×667: first paragraph y | 232.71875 | 179.390625 |
| Kanso at 320×568: first paragraph y | 230.71875 | 209.390625 |
| Kanso phone formatting controls | 44×44 | 44×44 |
| Atlas at 390×667: first weight input y | 348.765625 | 292.953125 |
| Atlas at 320×568: first weight input y | 344.765625 | 313.75 |
| Atlas at 390×667: Finish y | 795.75 | 60 |
| Atlas at 1440×960: weight width | 428.5 | 210.765625 |
| Atlas at 1440×960: reps width | 428.5 | 151.75 |
| Atlas numeric control height | 44 | 44 |

The two recorded analysis dates, 2026-12-01 and 2026-12-07, occupy a useful initial span. Explicit “Last 2 weeks” and custom 12/1–12/7 choices survived reload. Both root-included 2× text and fixed-root/descendant 2× text modes were exercised. Atlas fields and Finish remained reachable; Kanso active formatting controls remained 44×44 and the More Formatting menu opened in both modes.

### Exact Kanso cold result

Use the `cold2` evidence for this comparison. Same complete input, same River note, same target paragraph, 1440×960, CDP `Browser.close`, private server stop, private server restart, complete persistent Chrome restart, navigation to root without note/block query.

- Baseline239 before close: scrollTop874, paragraph y523.515625, stored scroll0.
- Baseline239 after reopen: scrollTop0, paragraph y1397.515625.
- Candidate before close: scrollTop874, paragraph y523.515625, stored scroll874.
- Candidate after reopen: scrollTop874, paragraph y523.515625.

The full candidate flow separately covered ordinary note switching, explicit search/block jump precedence, server-off offline cold root reopening, the next real edit with Undo/Redo, online reconnect, native export/restore and the next restored edit.

A bounded long-note wheel observation is preserved at `evidence/v08/actual-refinement-248/kanso-candidate-scroll/wheel-observation.json`: eight 180 px bursts including reverse direction, 115 recorded frames, median16.7 ms, p9516.8 ms, maximum83.4 ms, one long task. Each observed scrollTop already matched persisted reading storage. These are the actual private Chrome observations.

## Exact 1RM basis

`evidence/v08/actual-refinement-248/atlas-1rm-trace.json` was produced by invoking the unchanged actual domain functions on the candidate’s native 93-record export.

For the 12/7 three completed work sets:
- 100 kg ×5 @RPE8: effective repetitions7, RPE-adjusted Brzycki120 kg.
- 80 kg ×5 @RPE7: effective repetitions8, RPE-adjusted Brzycki99.310345 kg.
- 80 kg ×5 @RPE7: same99.310345 kg.

The training reference is the latest day’s median of eligible comparable sets:99.310345, displayed99.31. The rep-based analysis uses the best completed non-warmup set within its selected range:100×36/(37−5)=112.5 kg. It does not add RPE-derived repetitions. The UI now identifies those distinct bases in the existing controls/labels. The 84-day lookback, eligibility, comparison context, daily median, manual override behavior and domain formulas were preserved.

## Native preservation and workflow evidence

Inputs were the full native archives:
- Atlas91 records and3 original images: `/home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-205/native/clean-authored-full.atlas`
- Kanso12 notes,10 original attachment records and the captured unsaved draft payload: `/home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-212/019-input-unsaved-native.zip`

Atlas final candidate:
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/atlas-candidate-2/report.json`:40 checks passed, complete, no page errors.
- Initial91-record import/export retained all original fields and all3 image bytes.
- Adding two80×5 @RPE7 sets produced93 records. Original91 records and plan-draft header stayed exact at that stage.
- Entire browser and server were closed; offline root reopen retained100/80/80.
- A real workout-note edit, Undo, Redo, save, offline export and all3 original image downloads passed.
- Online reconnect retained the edit. Finish completed the existing session.
- Final93-record export imported into a fresh account/state with complete owner-mapped native equality, including the plan draft and media bytes. The adjacent unfinished plan was opened and its fields checked before and after restore.
- Next restored note edit survived save and reload.
- `atlas-final-native-preservation-qualified.json` records every original-field difference: the authored note, completed status, existing Finish recordedAt, revision and updatedAt on the original active session. Other original records, the entire plan-draft header and all3 original media bytes match.

Kanso:
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-candidate-1/result.json`:27 checks passed, complete, no page errors.
-12 notes and all11 payloads (10 attachments plus capture-draft payload) retained by direct byte comparison.
- All original authored fields retained on import. Only the intended River content was edited during the workflow; other notes, capture drafts, aliases, links, courses, agent and related sections retained.
- Complete final-native restore matched all authored fields and payload bytes. Next restored edit persisted.
- Active2× toolbar observations: `kanso-candidate-text2/result.json`; subsequent unchanged native export qualification: `kanso-candidate-text-tail/result.json`.
- Baseline native archive qualification: `kanso-before-1/comparison-qualified.json`.

First failures remain in their original evidence directories. `FIRST-FAILURES.md` distinguishes the reproduced product defect from harness corrections and records the focused continuations.

## Exact original PNGs for visual review

These are native screenshots, not edited/composited images.

Atlas final working screens:
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/atlas-candidate-2/screens/editor-1440x960.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/atlas-candidate-2/screens/editor-390x844.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/atlas-candidate-2/screens/editor-390x667.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/atlas-candidate-2/screens/editor-320x568.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/atlas-candidate-2/screens/analysis-initial-desktop.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/atlas-candidate-2/screens/analysis-initial-phone.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/atlas-candidate-2/screens/editor-390x667-2x-root.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/atlas-candidate-2/screens/editor-390x667-2x-fixed-root.png`

Matched Atlas before PNGs use the same filenames under:
`/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/atlas-before-1/screens/`

Kanso clean final working screens:
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-candidate-clean/editor-1440x960.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-candidate-clean/editor-390x844.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-candidate-clean/editor-390x667.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-candidate-clean/editor-320x568.png`

Matched Kanso before PNGs use the same filenames under:
`/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-before-clean/`

Cold before/after:
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-before-cold2/before-browser-close.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-before-cold2/after-browser-close.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-candidate-cold2/before-browser-close.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-candidate-cold2/after-browser-close.png`

Active2× Kanso:
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-candidate-text2/active-toolbar-2x-root.png`
- `/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/kanso-candidate-text2/active-toolbar-2x-fixed-root.png`

## Build and GET-only delivery identifiers

Builds passed against shared existing dependencies:
- Kanso: `npm run build -- --outDir ../kanso-dist` from the isolated Kanso source; its build includes `tsc --noEmit`.
- Atlas: `node --experimental-transform-types docs/reviews/v08/actual-refinement-248/build-atlas.mjs <candidate-source> <candidate-dist>`.
- Atlas isolated frontend: `node .artifacts/actual-refinement-248/atlas-source/node_modules/typescript/bin/tsc -p .artifacts/actual-refinement-248/tsconfig.atlas-ui.json --noEmit`.

Build evidence: `evidence/v08/actual-refinement-248/{kanso-build.log,atlas-build.log,atlas-typecheck.log}`. Kanso log is an explicit excerpt; the complete durable process output remains in the WebCodex task.

After root integrates the frontend, GET-only version observation can use these existing build entries:

| Product | GET entry | Expected candidate identifier |
|---|---|---|
| Atlas | `/` | script `/assets/index-DLy0f7or.js`, CSS `/assets/index-CO38EpXn.css` |
| Atlas | `/sw.js` | existing cache version `atlas248-atlas-dist-1796704007895` |
| Atlas | `/manifest.webmanifest` | existing start URL `/#/overview` |
| Atlas | `/assets/Training-CTXS5KH-.js` | new working header and visible basis labels |
| Atlas | `/assets/ExerciseAnalysis-BGGf-VDN.js` | recorded initial span and rep-based labels |
| Kanso | `/` | script `/assets/index-B-fd3-jF.js`, preload `/assets/block-editor~index-Cwb9H5Wa.js` |
| Kanso | `/sw.js` | existing shell cacheName `kanso-app-v8` and candidate asset list |
| Kanso | `/manifest.webmanifest` | existing start URL `/` |

These are existing compiler/service-worker identifiers, not a new verification mechanism. `evidence/v08/actual-refinement-248/dist-entries.json` contains the complete entry metadata.

## Fresh private reviewer fixture entry

Use an independently owned state/profile/port. The candidate source and dist are ready; the prior private profiles have been removed.

Atlas private backend runner:
`/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py`

Arguments:
`--dist <candidate-atlas-dist> --state <reviewer-owned-state> --port <reviewer-port> --backend-root /home/nvidia/ping/training-atlas`

Use its local `access-private.json` only to fill the private sign-in UI. Import through Data and settings → Import and backup → Restore from complete backup → choose the91/3 `.atlas` file → Confirm or resume restore. For the comparison task, Today → Continue workout opens “Cold205 — low-bar squat progression”; set1 is already100×5 @8. Native UI adds set2 and set3 as80×5 @7. The adjacent unfinished plan is “December Base — three calm mornings” → Week1 → Add session.

Kanso private runtime entry:
`/home/nvidia/ping/productive-ui/.artifacts/actual-cold-244/kanso-runtime.mjs`

It imports the unchanged actual Kanso server. Supply reviewer-owned `DATA_DIR`, `PORT`, `PREVIEW_PORT`, and `KANSO_DIST_DIR=<candidate-kanso-dist>`; launch with Node24. On the empty normal UI, `#workspace-import-files` accepts the full12-note native zip. The River note is “河岸修繕工作坊｜十二月計畫”, id `248070a7-c870-4b91-ae22-f84eb4868485`. Search “螺絲起子” and choose the result with that title; a different short note also contains that phrase. For cold root reopening, close the entire Chrome process and private server, restart with the same private data/profile, then navigate to `/`.

Runtime binaries:
- Python Playwright: `/home/nvidia/ping/markword/.venv/bin/python`
- Node: `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node`
- Chrome: `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`

Reproducible native runners and trace script are in `docs/reviews/v08/actual-refinement-248/`. The independent reviewer can use the fixture entry above without using the builder reports.

## Cleanup

`/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-248/runtime-cleanup-final.json` records all25050–25069 ports closed, no owned browser/server processes remaining, and removal of ten private runtime/profile folders. Source candidates, overlays, preimages, complete dist, native archives, original PNGs, raw observations and first failures remain. Disk used65.64% at cleanup.

## Retained fresh handoff states

Two normal-native-import handoff states were reconstructed after the initial cleanup and are retained with their closed browser profiles. Full input/export comparisons passed for91/3 and12 notes/all11 original payloads.

- Atlas state: `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/atlas-candidate-handoff/state-main`
- Atlas profile: `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/atlas-candidate-handoff/profile-main`
- Kanso data: `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/kanso-candidate-handoff/data`
- Kanso profile: `/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-248/kanso-candidate-handoff/profile`

Both servers and entire Chrome contexts are closed. All25050–25069 ports were rechecked closed. The independent reviewer may start from the original complete native archives.
