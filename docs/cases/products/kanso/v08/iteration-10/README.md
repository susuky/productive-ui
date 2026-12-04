# Kanso v0.8 — iteration 10

Long research notes now expose their existing chapter navigator from the document toolbar. Native canvas source cards give the lead summary more readable spacing while preserving saved geometry. Empty shortcut navigation, small graph inspection, and keyboard operation of native drawing choices received a focused second pass.

## Result and evidence

| Observed task | Before | Iteration 10 |
| --- | --- | --- |
| Open the chapter list | More menu → outline: 2 actions | Existing toolbar → chapters: 1 action; shown for documents with at least 3 headings |
| Return to section 35 on a phone | The outline stayed open and editor focus was lost | Search, select, close overlay, and focus the actual heading at 390 × 640, 320 × 568, and 390 × 360 |
| Canvas lead text | 16px type with 18.4px line spacing | Same 16px type with 24px line spacing |
| Card hierarchy | 23px title / 19px section cue | 23px title / 17px section cue; lead text has priority in the available height |
| Existing card geometry | 320 × 233.7px in the captured scene | Exact original position, width, height, angle, element IDs, and source relationships retained |
| New card size | 320 × 233.7px for these examples | 320 × 269.7px, accommodating the more readable line spacing |
| Empty shortcut section | A 44px heading row | Creation moves into the existing notebook heading; the empty section consumes no row |
| Fresh tag navigation | 6 visible tag buttons repeating notebook categories | Existing tag disclosure starts collapsed; an explicit saved preference and tag selection still reopen it |
| Two-node graph at 1440 × 900 | Canvas width 685.33px of the 1,223px graph stage | Canvas width 1,223px; the existing inspector header remains reachable at 320 × 50px |
| Drawing radio accessible names | 29 / 29 named in Chromium's accessibility tree | 29 / 29 named; existing native labels retained |
| Space on focused dash / font-size radios | Both choices remained unchecked | Both choices update through the native keyboard behavior and persist after reload |

The graph dimensions above come from clipped element geometry. The recorded 5 × 5 hit-test sample is a separate interaction measurement; visual coverage is recorded as not measured. Full observations, not rounded table values, remain in the result files.

### Matched views

The original baseline uses iteration 9. The final release views use the frozen iteration 10 build with the same fictional fixture and viewport. The supplemental baseline uses the saved reading/card build, immediately before the sidebar, graph, and radio-keyboard edits.

| View | Before | Final |
| --- | --- | --- |
| Long document, 1440 × 900 | [Baseline](evidence/before-long-note-1440x900.png) | [Release](evidence/release-long-note-1440x900.png) |
| Chapter list, 1440 × 900 | [Baseline](evidence/before-outline-1440x900.png) | [Release](evidence/release-outline-1440x900.png) |
| Chapter return, 320 × 568 | [Baseline](evidence/before-section-35-320x568.png) | [Release](evidence/release-section-35-320x568.png) |
| Short keyboard viewport, 390 × 360 | [Baseline](evidence/before-section-35-390x360.png) | [Release](evidence/release-section-35-390x360.png) |
| Two source cards, 1440 × 900 | [Baseline](evidence/before-canvas-two-cards-1440x900.png) | [Release](evidence/release-canvas-two-cards-1440x900.png) |
| Fit all, 320 × 568 | [Baseline](evidence/before-canvas-fit-320x568.png) | [Release](evidence/release-canvas-fit-320x568.png) |
| Empty shortcuts and initial tags | [Supplemental baseline](evidence/supplemental-final-before-sidebar-empty-1440x900.png) | [Final](evidence/supplemental-complete-sidebar-empty-1440x900.png) |
| Two-node graph | [Supplemental baseline](evidence/supplemental-final-before-graph-two-nodes-1440x900.png) | [Final](evidence/supplemental-complete-graph-two-nodes-1440x900.png) |
| Native drawing controls | [Supplemental baseline](evidence/supplemental-final-before-drawing-radios-1440x900.png) | [Final](evidence/supplemental-complete-drawing-radios-1440x900.png) |

The seven matched image pairs and their measured dimensions are also available in [caseviewer-pairs.json](caseviewer-pairs.json).

Additional final views: [chapter search at 320px](evidence/release-outline-filter-320x568.png), [selected third source card at 320px](evidence/release-canvas-third-card-320x568.png), and [expanded graph inspector](evidence/supplemental-complete-graph-expanded-1440x900.png). The final graph image follows an explicit tag-navigation test, so the tags are expanded by that saved choice. The fresh sidebar image shows the collapsed default.

## Implementation decisions

### Chapter return

The application already had an outline in its More menu. This change reuses that navigator and its existing heading IDs and reveal function. Documents with three or more headings gain a chapter button in the current toolbar. Documents with at least twelve headings gain a search field inside the outline. A single match opens with Enter, and Arrow Down moves into results.

On narrow workspaces, choosing a chapter closes the existing overlay before revealing and focusing the real heading. Navigation leaves document content unchanged. The replay types into section 35, saves, reloads, and finds the same reading block at the same vertical position. The one-heading fixture keeps its simpler toolbar.

### Native source cards

The card's native title and text objects remain in the scene. The lead receives priority when an existing card has limited height; later excerpt lines are shortened with a visible ellipsis. Full source excerpt text stays in the native object's originalText, and the existing source action opens the complete note.

The replay upgrades the actual baseline scene, verifies every pre-existing native element ID, and compares each card's x, y, width, height, and angle. It then resizes one card with the pointer, reloads, edits its source, and returns to the canvas. The neighboring card stays fixed throughout.

Only newly inserted cards receive the natural height needed for the new spacing. Selecting an inserted card now selects its existing group, giving it a single card selection frame. The drawing switch retains access to the native toolbar. Manual zoom, source return, Fit all, third-card insertion, native drawing, and saved scene reopening were exercised.

At 320px, fitting several cards into the viewport necessarily makes their text smaller. Fit all continues to show the whole scene, and manual zoom remains the user's choice. No automatic zoom or content removal was added.

### Compact navigation and graph inspection

The empty shortcuts heading disappears while its creation action remains in the notebook heading. Adding the first shortcut restores its normal section; removing the last returns to the compact state. Tags use their existing disclosure and retain explicit saved preferences.

A fresh graph with four or fewer nodes starts with the existing neighbor inspector collapsed. Explicit inspector preferences and the camera still survive reload. The same header expands the full inspector. The supplemental replay also exercises second-layer scope and the existing mobile filter entry at 390px and 320px.

### Drawing accessibility finding

Chromium's accessibility tree already supplied names for all 29 radios, including drawing style and font size. A role-name lookup in the automation library did not resolve those label-title names, which initially produced a locator timeout. The retained native accessibility snapshot established the actual names.

The keyboard probe found a separate real behavior: Space on a focused native radio did not check it, while clicking the same label did. Excalidraw's document-level Space-to-pan handler consumed the input. The canvas now stops propagation of Space and arrow keys from a focused radio at keydown and keyup, allowing the browser's native radio behavior to run. The actual dash and font-size choices pass with Space and survive reload.

## Validation

Checks are grouped by the build stage where they ran. The reading/card pass completed before the supplemental changes. The final build then received the focused supplemental pass and release-screen smoke.

| Run | Stage and result | Evidence |
| --- | --- | --- |
| Matched chapter/card baseline | Iteration 9: 21 / 34 | [Results](before-results.json), [log](final-baseline-replay.log) |
| Chapter/card flow | Reading/card stage: 34 / 34 | [Results](after-results.json), [log](final-after-replay.log) |
| Existing scene and manual resize | Reading/card stage: 16 / 16 | [Results](preservation-results.json), [log](final-preservation.log) |
| Prior daily flows | Reading/card stage: 21 / 21 | [Results](regression-daily-results.json), [log](regression-daily.log) |
| Prior preservation flows | Reading/card stage: 20 / 20 | [Results](regression-preservation-results.json), [log](regression-preservation.log) |
| Supplemental baseline | Saved reading/card stage: 12 / 17 | [Results](supplemental-final-before-results.json) |
| Supplemental final | Final frozen build: 17 / 17; zero runtime errors | [Results](supplemental-complete-results.json), [log](supplemental-complete.log) |
| Release images | Final frozen build: no runtime errors | [Results](release-screens-results.json), [log](release-screens.log) |
| TypeScript and production build | Final build: passed | [Log](final-build.log) |
| Incremental source patch and scripts | Reverse application check and script syntax passed | [Source validation](source-validation.json) |
| Evidence package | Maintained local links and skill structure passed | [Package check](package-check.log) |
| Production deployment | See the deployment record below | [Result](deployment-result.json), [log](deployment.log), [smoke](deployment-smoke-results.json) |

The interaction replay uses real browser inputs. Native canvas geometry is observed through read-only access to the mounted Excalidraw state. The long-note fixture, source notes, canvas scenes, and isolated data directories are synthetic.

### Retained attempts

- baseline-initial-probe-results.json preserves an overly broad menu-container probe. The final probe measures visible selected-shape-actions.
- candidate-a-results.json passed 31 checks, but visual inspection found that a 24px title orphaned a final CJK character. Candidate B restored 23px while retaining the improved hierarchy.
- preservation-b-results.json preserves the six completed checks and the timeout from a nonexistent zoom test ID. The corrected replay uses the actual named zoom button; preservation-c-results.json and the final preservation run pass all sixteen checks.
- supplemental-before-results.json retains an incorrect graph text selector. The meter now measures the rendered span.
- supplemental-baseline-results.json retains the incorrect assumption that the mobile scope select is directly visible. The final replay opens the existing graph filter first.
- supplemental-after-results.json retains the radio role-name locator timeout. The Chrome accessibility tree and radio-probe-results.json record the actual accessible names and keyboard behavior.
- supplemental-final-after-results.json retains the two genuine Space-key failures before the focused propagation fix. The final supplemental-complete-results.json passes all seventeen checks.

Failed screenshots and logs remain alongside these results. The historical after-* images describe the reading/card stage; release-* and supplemental-complete-* identify the final frozen build.

## Inputs and source scope

The initial work followed the Kanso and Productive UI repository instructions and the WebCodex task workflow. The Productive UI skill was read at the supplemental decision stage, after the 34 + 16 + 21 + 20 checks had completed. The exact read list and timing are in [skill-reading-stage.txt](skill-reading-stage.txt).

The [skill input snapshot](skill-input/SKILL.md) preserves the files actually read. Missing linked chapters were added during packaging from the same existing shipping revision specified in the provenance record. Those packaging-only files were not read for the decisions above, and the original read snapshots were not overwritten.

| Source path | Before | After |
| --- | --- | --- |
| src/App.tsx | [Before](source-before/src/App.tsx) | [After](source-after/src/App.tsx) |
| src/components/OutlineNavigation.tsx | [Before](source-before/src/components/OutlineNavigation.tsx) | [After](source-after/src/components/OutlineNavigation.tsx) |
| src/components/OutlineNavigation.css | [Before](source-before/src/components/OutlineNavigation.css) | [After](source-after/src/components/OutlineNavigation.css) |
| src/components/CanvasEditor.tsx | [Before](source-before/src/components/CanvasEditor.tsx) | [After](source-after/src/components/CanvasEditor.tsx) |
| src/components/WorkspaceNavigation.tsx | [Before](source-before/src/components/WorkspaceNavigation.tsx) | [After](source-after/src/components/WorkspaceNavigation.tsx) |
| src/components/GraphView.tsx | [Before](source-before/src/components/GraphView.tsx) | [After](source-after/src/components/GraphView.tsx) |
| src/components/GraphView.css | [Before](source-before/src/components/GraphView.css) | [After](source-after/src/components/GraphView.css) |

[refinement.patch](refinement.patch) contains only the incremental difference from the captured working-tree baseline across these seven files. source-stage-2-before preserves the intermediate App and CanvasEditor source before the supplemental changes. Existing dirty application work was retained.

## Reproduce with fresh data

The fixture entry is [fixture.mjs](fixture.mjs), containing fourteen fictional notes, eleven relationships, a long research note, and a blank research canvas. It includes no review scores or diagnostic conclusions.

Start the frozen release with a new data directory:

~~~bash
KANSO_V08_DIST=/tmp/kanso-v08/dist-iteration10 \
KANSO_V08_DATA=$(mktemp -d /tmp/kanso-v08/cold-kanso10-XXXXXX) \
KANSO_V08_PORT=4386 KANSO_V08_PREVIEW=4387 \
node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-10/fixture.mjs
~~~

Wait for KANSO_V10_FIXTURE, then open http://127.0.0.1:4386/?view=home. Stop the fixture with SIGTERM. Select other unused ports when another reviewer is running.

The saved baseline builds are /tmp/kanso-v08/dist-iteration9 and /tmp/kanso-v08/dist-iteration10-reading. The final build is /tmp/kanso-v08/dist-iteration10.

The replay scripts start fresh child fixtures and close them in their final cleanup. Run each with a distinct phase name to preserve the existing evidence:

~~~bash
node replay.mjs local-replay /tmp/kanso-v08/dist-iteration10
node preservation.mjs local-preservation /tmp/kanso-v08/dist-iteration10
node supplemental.mjs local-supplemental /tmp/kanso-v08/dist-iteration10
node regression-daily.mjs local-daily /tmp/kanso-v08/dist-iteration10
node regression-preservation.mjs local-regression-preservation /tmp/kanso-v08/dist-iteration10
~~~

Use the evidence directory as the working directory. Main and supplemental replays use ports 4386 / 4387; regression scripts use 4378 / 4379; release-screens.mjs uses 4396 / 4397.

## Deployment

Deployment completed on 2026-12-04 at 21:04:48 UTC through the existing Docker Compose service on port 4310. The actual health endpoint returned HTTP 200 and the container became healthy. The existing /home/nvidia/ping/kanso/data → /data mount was preserved. A read-only production browser smoke loaded the workspace, found the new-note action, and recorded zero runtime errors. The final build used by independent review remained frozen. See [deployment-result.json](deployment-result.json), [deployment.log](deployment.log), and [deployment-smoke-results.json](deployment-smoke-results.json).
