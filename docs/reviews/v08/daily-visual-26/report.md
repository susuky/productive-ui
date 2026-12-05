# Daily visual refinement 26

## Delivered result

Training Atlas now presents the active workout as a complete running sheet. Kanso presents one ordered index, with the continuation object emphasized inside that index. Both candidates preserve their established color and typography identities and use the existing native entry points.

The implementation changes five source files in isolated copies. The actual Training Atlas and Kanso repositories were not edited, staged, or committed by this task.

- [Interactive before/after comparison](compare.html)
- [Composition decision and A/B studies](design-decision.md)
- [Atlas patch](atlas.patch)
- [Kanso patch](kanso.patch)
- [Source and build handoff](handoff.json)
- [Exact publication manifest](publication-manifest.json)

No candidate score was assigned.

## Design decision

The eight composition studies use the same representative structure at 1440 × 900 and 390 × 844. Each product has two materially different routes.

Atlas A retained an isolated workout card with the action after the plan. Atlas B brought the action and workout scope forward and showed every exercise with its recorded sets. B was selected because a person can recognize both where to resume and the extent of the session at the same glance. The actual implementation keeps the dark olive dashboard and pale workout surface, the established desktop columns, and all existing health destinations.

Kanso A retained a separate featured card above the index. Kanso B put the real list first and emphasized the continuation object within it. B was selected because it keeps documents, canvases and databases in the same sequence and gives newly updated work a visible place immediately. The serif title and green identity remain; their emphasis belongs to a real working object.

The studies are labeled composition images. The formal evidence uses the actual product build with its complete sidebar, header, navigation and native controls.

## What changed

### Training Atlas

The active workout preview includes every exercise in session order. Each row shows recorded/total sets and the next planned set's dose. When an exercise has no planned set remaining, its last set remains visible. Existing units and per-hand/per-side context remain intact.

The phone layout uses a compact three-column row where space permits and two lines when text enlargement requires it. The action appears before the ledger. The reserved narrow scrollbar gutter is released on phone widths. Long workout titles wrap without the previous visual clamp.

Recovery uses the existing score-band wording alongside the score; the underlying calculation and stored records are unchanged. The existing layout action now has a visible localized label and an accessible name containing that label. The phone header omits the device action already available through Health and More.

Changed files:

- `apps/web/src/components/TodayOverview.tsx`
- `apps/web/src/components/TodayOverview.css`
- `apps/web/src/components/OverviewBlocks.tsx`

### Kanso

The separate opening card is removed. All results remain in the same list, with one open action per object. The default query requests updated order, and displayed dates use the corresponding updated timestamp.

The most recently opened object receives continuation emphasis at its real list position. With no recent object, the first current result receives emphasis. This works for all content kinds, including a newest canvas. Filtering keeps the actual filtered order and omits continuation emphasis.

Ordinary document excerpts use the first available natural sentence; search-match excerpts retain their existing behavior. Canvas fragments such as “潮位 · 風向 · 取樣位置” remain complete. The full authored content is unchanged. Sidebar secondary navigation is quieter, while the native note editor, canvas, import, history and persistence paths stay available.

Changed files:

- `src/components/KnowledgeDesk.tsx`
- `src/components/knowledge-desk.css`

`scripts/excalidraw-history.mjs` was not edited. Root owns the separate history repair and its evidence.

## Matched visual evidence

The formal matrix contains 50 matched records and 100 primary screenshots:

| State | Products | Viewports per phase | Phases | Records |
| --- | --- | ---: | ---: | ---: |
| Home | Atlas, Kanso | 5 | Before, after | 20 |
| Actual editor / title focus | Atlas, Kanso | 5 | Before, after | 20 |
| Open filter controls | Kanso | 5 | Before, after | 10 |

Every record has a normal-text and true 2× screenshot. Kanso additionally has 10 body-focus screenshots after pressing Enter in the long title. The viewports are 1440 × 900, 1024 × 768, 390 × 844, 320 × 568 and 390 × 420.

Both phases use the same synthetic notes, workout, health records, full long title, account and fixed browser clock. Private pre-native and post-native database snapshots preserve the successful save tests. The live comparison fixtures were then restored to their original matched state. Earlier editor captures with a different number of connected browser clients are archived privately; the final editor captures use closed background contexts.

Home capture parks the pointer in empty space, clears focus and starts at the top. This removes a misleading HRV hover highlight seen in an early candidate image.

### Observed changes

| Matched state | Before | After | Practical effect |
| --- | --- | --- | --- |
| Atlas, 390 × 844, normal text | 1 exercise visible | All 3 exercises visible | The session's scope is readable immediately. |
| Atlas, 390 × 844, normal text | 343px usable workspace width | 358px | The right-side reserved gutter is recovered. |
| Atlas, 390 × 844, 2× text | 1 exercise fully visible | 2 exercises fully visible | More of the active session remains readable with enlarged text. |
| Atlas, 320 × 568, normal text | 1 exercise visible | 3 exercises visible | The narrow layout preserves a useful working list. |
| Kanso, 390 × 844, normal text | Latest canvas title starts at y=375px | Same title starts at y=196px | Updated work appears 179px earlier. |
| Kanso, normal home | 13 index rows plus a separate featured object | 14 objects in one index | Every object retains one consistent list position. |

At 390 × 420, Atlas shows two complete exercise rows above the fixed bottom navigation; the third requires scrolling. At 320 × 568 with 2× text, the workout title and continuation action occupy the first screen, with the exercise ledger below. The captures retain these real limits.

The [home measurements](../../../../evidence/v08/daily-visual-26/home-matrix-summary.json), [editor measurements](../../../../evidence/v08/daily-visual-26/editor-matrix-summary.json) and [filter measurements](../../../../evidence/v08/daily-visual-26/kanso-filter-matrix-summary.json) contain each viewport and state.

## Text enlargement protocol

The current installed Productive UI constructed-stylesheet helper captures all original HTMLElements together, including HTML. It scales computed font size and numeric line height by exactly 2, waits for the original and enlarged styles to settle, and preserves native appearance.

Across the 50 formal snapshots:

- Original and enlarged styles settled.
- HTML was included.
- Added and disconnected element counts were zero.
- Font, numeric line-height and native-appearance mismatch counts were zero.
- Completeness was true.
- Root horizontal overflow was zero.

Each full measurement remains private, including every element's original and resulting values. The public summaries retain the protocol fields and counts.

Native transitions have their own observations. Pressing Enter from the Kanso title replaces 4 interface nodes. Changing the content-type filter replaces the result list. Opening and cancelling Atlas layout editing replaces its action controls. Those transition observations are retained as incomplete; the next stable state receives a fresh complete 2× snapshot before its formal screenshot.

## Focused behavior checks

### Atlas record, save and reload

The actual workout UI recorded the third bench set at 67.5 kg × 8. After Save progress and reload, the recorded weight remained 67.5 kg. The home summary showed 3/12 sets, bench 3/4, and all three exercises. The next pending bench set still displayed its planned 65 kg × 8.

The visible layout control opened and cancelled successfully at 320 × 568 with enlarged text. Its open state also has a complete 2× measurement and screenshot.

- [Save/reload result](../../../../evidence/v08/daily-visual-26/atlas-native-save-reload-summary.json)
- [Reload screenshot](../../../../evidence/v08/daily-visual-26/atlas-native-record-reload.png)
- [Updated overview](../../../../evidence/v08/daily-visual-26/atlas-native-progress-overview.png)
- [Layout result](../../../../evidence/v08/daily-visual-26/atlas-layout-native-summary.json)

### Kanso save, order, filter and native canvas

The native title field and rich editor saved a longer title and an additional paragraph. Reload retained both. The note moved to the first position in updated order and received continuation emphasis; all 14 object IDs remained in the list.

The native content-type select worked at 390 × 420 with 2× text and returned exactly the canvas object. A fresh post-filter snapshot was complete.

Opening the canvas from the real desk showed its authored content. The native fit shortcut and reload retained that content. The screenshot includes the real Excalidraw canvas and controls.

- [Save/order result](../../../../evidence/v08/daily-visual-26/kanso-native-save-reload-summary.json)
- [Saved note](../../../../evidence/v08/daily-visual-26/kanso-native-edit-reload.png)
- [Updated order](../../../../evidence/v08/daily-visual-26/kanso-native-updated-order.png)
- [Filter result](../../../../evidence/v08/daily-visual-26/kanso-filter-native-summary.json)
- [Canvas result](../../../../evidence/v08/daily-visual-26/kanso-native-canvas-summary.json)
- [Native canvas](../../../../evidence/v08/daily-visual-26/kanso-native-canvas-fit.png)

## Independent interface checks and retained failures

The portable interface audit reported no home findings for either phase. axe was run on complete desktop and phone shells for both products.

An initial axe run found that the newly visible Atlas layout label was missing from its accessible name. The name now includes “版面” / “layout” / “配置”, and the focused rerun no longer reports that target. The original failed result remains in [axe-summary-initial.json](../../../../evidence/v08/daily-visual-26/axe-summary-initial.json).

The final [axe summary](../../../../evidence/v08/daily-visual-26/axe-summary.json) retains existing desktop findings: Atlas's account button name, and Kanso's tree child roles plus existing navigation label/name mismatches. Both phone home shells have no axe violations. Atlas retains color-contrast items requiring manual review in both phases. The Kanso editor's existing 17px task checkbox and icon-only text audit findings remain in the raw results.

Original setup and test failures are retained:

- The first isolated Atlas server required connector, worker and migration dependencies to be copied.
- Kanso's candidate server was initially started before the frontend build existed; its API landing screenshot and logs remain.
- The first Atlas editor capture used an ambiguous weight-field locator. Scoping it to the bench exercise region produced the complete successful matrix.
- The first canvas click targeted the static drawing canvas. The corrected interaction targets the native interactive canvas.
- The WebCodex process limit was resolved by consolidating only this task's candidate fixture servers.

No production source behavior was changed to accommodate these test failures.

## Open desktop findings for root integration review

The following findings remain open for root to assess and resolve during integration. Each entry includes the actual target and raw evidence in [open-desktop-axe-findings.json](../../../../evidence/v08/daily-visual-26/open-desktop-axe-findings.json).

| Product | Rule ID | Impact | Actual target | Baseline raw evidence |
| --- | --- | --- | --- | --- |
| Atlas | label-content-name-mismatch | serious | `.account` | `atlas-before-home-1440x900-axe.json` |
| Kanso | aria-required-children | critical | `.tree-window` | `kanso-before-home-1440x900-axe.json` |
| Kanso | label-content-name-mismatch | serious | `.brand-home` | `kanso-before-home-1440x900-axe.json` |
| Kanso | label-content-name-mismatch | serious | `.nav-capture` | `kanso-before-home-1440x900-axe.json` |
| Kanso | label-content-name-mismatch | serious | `button[aria-label="Course Hub"]` | `kanso-before-home-1440x900-axe.json` |

Raw files are under `.artifacts/daily-visual-26/measurements/`. The public JSON retains each target's actual HTML and axe failure summary, together with the corresponding after evidence filename.

## Open expired-session layout finding

The final Atlas build also reproduces a 50px horizontal overflow in the expired-session state at 320 × 568 with true 2× text. The actual overflowing target is `a.mobile-settings[aria-label="設定"]`: left 282px, width 88px, right 370px, against a 320px viewport. The reauthentication header is visible.

[Expired-session screenshot](../../../../evidence/v08/daily-visual-26/atlas-expired-session-320x568-2x.png) and [DOM geometry, actual HTML, and reproduction](../../../../evidence/v08/daily-visual-26/atlas-expired-session-overflow.json) remain open for root to address. The original restored-snapshot failure is retained separately. The 50 formal matched records use the authenticated state.

## Release checks

Both product builds completed successfully. JavaScript syntax checks passed for the comparison page script, capture script, and candidate runtime launcher. The comparison page also loaded both image states through its native controls without phone overflow.

The repository link check (`python3 scripts/check.py`) exited 1 with three links in the parallel daily-cold-25 review still unresolved at capture time:

- `docs/reviews/v08/daily-cold-25/index.md` → `public-manifest.json`
- `docs/reviews/v08/daily-cold-25/index.md` → `../../../../evidence/v08/daily-cold-25/process-closure.json`
- `docs/reviews/v08/daily-cold-25/phase-1-report.md` → `public-manifest.json`

The exact output is retained in `.artifacts/daily-visual-26/repository-check.log`. Root can complete those parallel review links during integration. [Release check results](../../../../evidence/v08/daily-visual-26/release-checks.json) retain the actual exit codes.

## Handoff and reproduction

WebCodex task: `55ac1f04bb5b49fd902efd1213b38d1f`.

Project root: `/home/nvidia/ping/productive-ui`.

Private source and build paths:

| Product | Baseline source | Candidate source | Candidate build |
| --- | --- | --- | --- |
| Atlas | `.artifacts/daily-visual-26/atlas/source-baseline` | `.artifacts/daily-visual-26/atlas/source-candidate` | `.artifacts/daily-visual-26/atlas/build-iteration26-frozen` |
| Kanso | `.artifacts/daily-visual-26/kanso/source-baseline` | `.artifacts/daily-visual-26/kanso/source-candidate` | `.artifacts/daily-visual-26/kanso/build-iteration26-frozen` |

Baseline served builds are Atlas `/tmp/atlas-v08/dist-iteration25-refined-candidate` and Kanso `.artifacts/daily-cold-24-followup/kanso/merged-iteration24-build`.

The private fixtures use Atlas before/after 18530/18531 and Kanso before/after 18532/18534, with preview ports 18533/18535. The completed baseline servers were stopped to release process capacity. Candidate ports 18531 and 18534/18535 remain active. They are separate from root and reviewer services. The current candidate launcher is `.artifacts/daily-visual-26/launch-final-after.mjs`. The capture script is `.artifacts/daily-visual-26/capture-matrix.mjs`; it imports the installed skill helpers directly.

Atlas build v4 and Kanso build v3 completed successfully. Build logs, complete measurements, original failures, synthetic fixture definitions, and pre/post-native snapshots remain under `.artifacts/daily-visual-26`. Root can apply the two patches or copy only the five files listed in `handoff.json`, then integrate its separately owned history repair.

The publication manifest is an array of `{path, bytes}` entries. It lists the exact public evidence and report files and excludes the manifest itself.
