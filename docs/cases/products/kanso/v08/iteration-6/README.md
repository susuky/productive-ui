# Kanso — local graph on a phone

The first local-graph view now shows both linked notes at 390 × 640 and 320 × 568. The existing neighbor disclosure starts collapsed on narrow graph containers. Its 44px button retains the note title and neighbor count; expanding it exposes the same neighbors, evidence, original-note actions and recommendations.

## Observed task and route decision

An isolated copy of the real task reproduced the clipped second card: two linked notes, a matching recommendation, and a 253.39px inspector on a 390 × 640 viewport left a 224.61px graph canvas. The target card crossed the canvas boundary and overlapped the controls.

Two actual alternatives were rendered before changing source:

| Route | 390 × 640 canvas height | Observation |
| --- | ---: | --- |
| Existing disclosure collapsed | 437px | Both cards readable, recommendations available through the existing entry. |
| Inspector initially expanded, capped at 32% | 325.05px | Both cards visible, but the recommendation body started below the visible portion of the inspector. |

The completed route uses the first composition, with a 44px disclosure target. That target makes the final collapsed panel 53px high and the final canvas 425px high.

[Collapsed route](evidence/route-a-collapsed.png) · [Capped expanded route](evidence/route-b-capped-expanded.png)

## Matched results

Both builds ran the same synthetic notes through the normal `startKanso` helper on separate temporary data directories and dynamically allocated loopback ports. Chromium used the same locale and viewport for each pair.

“Clear cards” means the rendered card lies inside the actual React Flow canvas and does not intersect the floating controls. Painted font size is the computed title font size multiplied by the actual viewport transform scale.

| Initial state | Before canvas height | After canvas height | Clear cards before → after | After painted title size |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844, two notes | 428.61px | 629px | 2 → 2 | 12.35px |
| 390 × 640, two notes | 224.61px | 425px | 1 → 2 | 12.35px |
| 320 × 568, two notes | 142.11px | 353px | 0 → 2 | 12.35px |
| 1440 × 960, two notes | 865px | 865px | 2 → 2 | 14.95px |
| 390 × 640, three notes | 346.22px | 425px | 2 → 3 | 12.12px |
| 390 × 640, touch pointer, two notes | 224.61px | 425px | 1 → 2 | 12.35px |

| Before | After |
| --- | --- |
| ![Before, 390 by 640](evidence/before-initial-short-phone.png) | ![After, 390 by 640](evidence/after-initial-short-phone.png) |
| ![Before, 320 by 568](evidence/before-initial-320-phone.png) | ![After, 320 by 568](evidence/after-initial-320-phone.png) |

[Three-note phone graph](evidence/after-three-short.png) · [Touch phone](evidence/after-touch-short.png) · [Desktop](evidence/after-initial-desktop.png)

## Source changes

The [scoped patch](refinement.patch) changes only `src/components/GraphView.tsx` and `src/components/GraphView.css`, relative to the exact dirty-file copies taken at the start of this work.

- Establish the neighbor panel's initial state from the measured graph width, then preserve that state during resizing and history navigation. Reading an already-open desktop inspector survives a resize to phone width.
- Fit a two- or three-node local neighborhood inside the measured canvas, leaving space for its count and controls. Small automatic neighborhoods use 124px row spacing. Automatic fitting stops at a scale of 0.925, which keeps the existing 13px title text above 12px.
- When a neighborhood needs more space, center its root at the existing readable 0.95 scale. Shared and keyboard-saved node positions continue to override automatic positions.
- After deliberate panning or a viewport control action, preserve the world point at the canvas center when the panel or window size changes. Opening and closing the panel restores the same camera at the original size.
- Cap an explicitly opened phone inspector at half the graph stage. Relationship inspection uses the same lower pane. The neighbor disclosure has a 44px touch target.


## Interaction evidence

The focused replay completed 60 checks with no browser runtime errors. It exercised actual rendered controls and backend persistence:

- Two-note entry, expanded/collapsed panels, both evidence excerpts and a single scroll area at normal phone, short phone, 320px phone and desktop sizes.
- Three-node directional graphs, a 13-node local graph, and a touch-pointer phone.
- Manual pan, panel opening/closing, height resize, original-note opening, browser Back and same-size reload. The recorded camera coordinates and world centers are compared.
- Space-select plus ArrowRight moves the real source node by 5 world units; its saved position survives reload.
- Relationship inspection opens the target's original text and returns to the same local range.
- Connecting the recommendation creates exactly one backend relationship, which remains after reload.

The before build completes the same replay with 45 passing checks and 15 failed checks. Those failures record the initial clipping, inspector allocation, touch target and camera reset behavior. These are scoped interaction checks.

[After raw results](regression-results.json) · [Before raw results](baseline-replay.json) · [Route measurements](before-and-routes.json)

## Behavior at the tightest sizes

At 390 × 640, deliberately expanding the inspector leaves a 239px canvas. Automatic framing keeps the root clear at 12.35px; the lower neighbor extends below that smaller canvas. Collapsing the existing disclosure restores the full 425px graph.

At 320 × 568, a three-note chain shows two clear cards at the readable scale; pan or the existing fit-all control reaches the remaining extent. A 13-note graph starts around its root at the same scale. This preserves readable exploration when fitting every card would shrink the labels.

Touch cards keep the existing two-line title treatment and menu target. Their full note names were verified through actual button accessible names: [record](accessible-names.json).

## Build and regression commands

Run from `/home/nvidia/ping/kanso`:

```sh
./node_modules/.bin/tsc --noEmit
./node_modules/.bin/vite build --outDir /tmp/kanso-v08/dist-iteration6
node tests/graph-layout-races.browser.mjs
```

TypeScript and Vite completed successfully. All five existing layout-race tests passed: offline reopening, concurrent peer moves, stale reads and the two reset/write race cases. See [build log](build.log) and [layout test log](layout-races.log).

The existing `tests/graph-navigation-reading.browser.mjs` stops at its reading-sidebar selector before graph entry on both builds. Its recorded outcomes are in [before failure](navigation-baseline/failure.json) and [after failure](navigation-regression/failure.json). The current note-menu, original-note, Back, reload and link journeys are recorded in the focused replay above.

## Replaying this run

The isolated fixture and runner are retained with the implementation workspace:

```sh
node /home/nvidia/ping/productive-ui/.artifacts/v08/kanso-iteration-6/replay.mjs before /tmp/kanso-v08/dist-iteration5
node /home/nvidia/ping/productive-ui/.artifacts/v08/kanso-iteration-6/replay.mjs after /tmp/kanso-v08/dist-iteration6
```

Each invocation creates and removes its own temporary data directory and closes its own server and browser. The fixture setup is `.artifacts/v08/kanso-iteration-6/fixture.mjs`; the exact pre-edit files, affected-file baseline diff and status are alongside it. The shared review fixtures and deployed service were left running as provided.

The final candidate build is `/tmp/kanso-v08/dist-iteration6`. This record covers implementation and replay; release handling belongs to the aggregate task.
