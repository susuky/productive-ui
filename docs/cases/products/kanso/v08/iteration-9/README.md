# Kanso iteration 9 — return to the research in progress

Kanso now returns from a source note to its originating canvas through the phone's app Back control, including after a reload. New phone cards stay readable, short-screen writing gains usable space, and returning to a document preserves a complete title or the exact reading line.

The final build is deployed on production port **4310**. Docker build and normal container replacement completed; the API and container health checks passed, and the existing data mount stayed unchanged.

## Matched observations

These are measurements of actual browser layouts using the same isolated 14-note fictional workspace and the same actions.

| Task and viewport | Iteration 8 | Iteration 9 |
|---|---|---|
| Canvas source → app Back, 390 × 640 | All notes; select the canvas again | Originating canvas directly |
| Source reload → app Back | Note list | Same originating canvas |
| Second card body text, 320 × 568 | 4.8 px painted size | 14.4 px painted size |
| Active writing body space, 390 × 360 | 147 px | 254 px |
| Title top after tag edit and reload, 320 × 568 | 29 px, partly behind the 53 px app bar | 65 px, fully below the app bar |
| Complete ordinary notes visible on Explore, 320 × 568 | 1 | 2 |
| Explore first ordinary note top | 396.86 px | 314.88 px |
| Explore featured card height | 178.27 px | 124.88 px |

The 107 px gain in short-screen writing is 73% more body space in that measured state. The existing 17 px document body text remains unchanged.

### Actual before and after

| Flow | Before | After |
|---|---|---|
| Return from canvas source | [390 × 640](evidence/before-source-return-390x640.png) | [390 × 640](evidence/after-source-return-390x640.png) |
| Insert second source card | [320 × 568](evidence/before-second-card-320x568.png) | [320 × 568](evidence/after-second-card-320x568.png) |
| Write at the start of a note | [390 × 360](evidence/before-writing-start-390x360.png) | [390 × 360](evidence/after-writing-start-390x360.png) |
| Edit tags and reload | [320 × 568](evidence/before-tag-reload-320x568.png) | [320 × 568](evidence/after-tag-reload-320x568.png) |
| Browse Explore | [320 × 568](evidence/before-explore-320x568.png) | [320 × 568](evidence/after-explore-320x568.png) |
| Long-note reading after writing and reload | [390 × 360](evidence/before-writing-tail-reloaded-390x360.png) | [390 × 360](evidence/after-writing-tail-reloaded-390x360.png) |

## Resulting behavior

### A stable source return

Each in-app history entry records its immediate originating note. The phone arrow uses that note's title as its accessible name and follows the existing browser history. The destination survives reload. Explore and list entry behavior remains covered in the same replay, including the retained Explore search query.

### Readable new cards

On a narrow canvas, a newly inserted source is placed below intersecting cards and framed as the active reading target. Existing card IDs, positions, dimensions, content, and source references stay intact. Desktop insertion still uses the nearby-card context.

A new insertion centers the added selection while retaining a manually chosen zoom. Source return, reload, and viewport resizing preserve the manual camera's world center. The existing **Fit all** control provides the full scene.

The return camera now uses the saved initial camera explicitly. A replay exposed that Excalidraw can provide its API before its initial camera has been applied; reading that transient zero-scroll state shifted the return view. The saved selection is used for automatic return framing without restoring native editing selection.

### More space during short-screen writing

At phone widths and a viewport height of 450 px or less, focusing the document body or its formatting controls collapses the document heading and cover. The original top bar and formatting toolbar stay available. The heading returns when the editor loses focus or the viewport grows.

The existing block-anchor restoration now also applies to ordinary documents. A 94-block research note retains its reading line when the heading changes between active writing and reload. Metadata focus that leaves a partially clipped title restores the complete heading on reopening.

### Two ordinary notes in reach

On short phones, Explore keeps the featured title, notebook context, and graph action. Secondary feature text and the redundant index heading yield space to the existing filter row and note list. Search, notebook and type filters, and the organize action remain in their original controls.

## Verification

| Check | Result |
|---|---:|
| Identical daily-use replay on the final matched baseline | 14 / 21 |
| Same replay on iteration 9 | **21 / 21** |
| Scoped preservation replay | **20 / 20** |
| Browser runtime errors in either final candidate replay | **0** |
| TypeScript and Vite production build | Passed |
| Scoped whitespace/diff check | Passed |
| Production API health | Passed |
| Production container health | Healthy |
| Production data mount | Unchanged |

The 21-check replay covers Explore density, beginning-of-note writing, typed text and tag persistence, title visibility after reload, Explore return, source return before and after reload, second-card readability, original geometry, canvas reload, Fit all, desktop readability, manual camera return, long-note writing, exact reading-line restoration, and search-query preservation.

The separate 20-check replay covers exact collapsed and noncollapsed selections at 320 and 390 px, height and width changes, manual reading with the caret offscreen, actual manual zoom, insertion at that zoom, original card geometry, camera persistence across reload, a two-card source reload followed by app Back at another viewport, and explicit Fit all recovery.

[Baseline results](before-results.json) · [Final replay](after-results.json) · [Preservation results](preservation-results.json) · [Build log](build.log) · [Deployment result](deployment-result.json) · [Deployment log](deployment.log)

## Iteration record

The initial candidate passed 19/20. Its manual-camera replay exposed the initialization timing issue. The next candidate passed 19/21 after an explicit long-note reading-line assertion revealed a 134 px shift following short-screen writing. Both findings were fixed before deployment. These results remain available in [candidate A](candidate-a-results.json), [candidate B](candidate-b-results.json), and the [camera diagnostic](camera-diagnostic-results.json).

The first baseline probe used a Space gesture that did not actually register a manual camera. It was replaced by an observed wheel pan; the [initial probe](baseline-initial-probe.json) is retained. The final fixture waits for seeding to complete and gives all 14 fictional notes deterministic dates, keeping the featured note and list order matched.

The findings source remains the [frozen independent review](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-products-cold-6/kanso-first-judgment.md). This iteration's evidence is the recorded interaction and layout results above.

## Reproduce

From the productive-ui repository on the configured Kanso development machine:

```bash
node docs/cases/products/kanso/v08/iteration-9/replay.mjs before /tmp/kanso-v08/dist-iteration8
node docs/cases/products/kanso/v08/iteration-9/replay.mjs after /tmp/kanso-v08/dist-iteration9
node docs/cases/products/kanso/v08/iteration-9/preservation.mjs preservation /tmp/kanso-v08/dist-iteration9
```

Each run starts its own fictional fixture as a child process, uses ports 4378/4379, and stops the child when it finishes. The fixture and the browser probes are included: [fixture](fixture.mjs), [matched replay](replay.mjs), [preservation replay](preservation.mjs), and [camera diagnostic](camera-return-probe.mjs).

## Source changes

The incremental patch is relative to the dirty working files at the start of this iteration. Existing application work was preserved.

[Incremental patch](refinement.patch) · [Diff check](diff-check.log)

| File | Before | After |
|---|---|---|
| App navigation | [App.tsx](source-before/src/App.tsx) | [App.tsx](source-after/src/App.tsx) |
| History state | [useWorkspaceTabs.ts](source-before/src/lib/useWorkspaceTabs.ts) | [useWorkspaceTabs.ts](source-after/src/lib/useWorkspaceTabs.ts) |
| Canvas placement and camera | [CanvasEditor.tsx](source-before/src/components/CanvasEditor.tsx) | [CanvasEditor.tsx](source-after/src/components/CanvasEditor.tsx) |
| Document reading position | [NoteSurface.tsx](source-before/src/components/NoteSurface.tsx) | [NoteSurface.tsx](source-after/src/components/NoteSurface.tsx) |
| Short-screen editing | [active-workspace.css](source-before/src/components/active-workspace.css) | [active-workspace.css](source-after/src/components/active-workspace.css) |
| Short-phone browsing | [knowledge-desk.css](source-before/src/components/knowledge-desk.css) | [knowledge-desk.css](source-after/src/components/knowledge-desk.css) |
