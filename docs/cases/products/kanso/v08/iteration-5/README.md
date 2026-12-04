# Kanso — canvas continuity refinement

A fresh reviewer changed the canvas height and reloaded, then saw only a clipped card at the edge. An independent reproduction against iteration4a made the card entirely offscreen after the same transition. The source card itself remained intact.

## Observed cause and repair

The canvas observer reacted to width changes only. Camera preferences used a leading 500 ms throttle: the final fitted position could occur inside the throttle window and never be saved. Reload then restored an earlier desktop camera on the phone.

The observer now includes height. The existing selected-object fit responds to either dimension. Camera storage writes the trailing settled value, and leaving the canvas or reloading flushes the actual latest camera. Manual panning and same-viewport restoration retain the chosen view. This source change is confined to CanvasEditor.tsx.

## Matched result

The same real source blocks, card IDs and scene position were inserted through the normal picker. Desktop → 390 × 640 → 390 × 360 → 390 × 640 was followed by an immediate reload.

| Observation at 390 × 640 | Before | After |
| --- | ---: | ---: |
| Card left edge after reload | 451.5 px, outside viewport | 35 px |
| Card top after reload | 425.3 px | 233.8 px |
| Card rendered width | 320 px | 320 px |
| Whole card visible in preview | No | Yes |
| Original card geometry / text | Preserved | Preserved |

After the repair, an actual 18 px horizontal / 12 px vertical pan survives an immediate reload with the same scale. Card geometry, source text, and identity remain unchanged. No page errors occurred. At the 390 × 360 short state, Fit scales the entire card into the 139 px preview; expanding back restores its full 320 px width. The narrow short state is an overview rather than a reading-size claim.

## Evidence

before/results.json and after/results.json retain every geometry and camera observation. Their matched screenshots show the short state, immediate reloaded tall state and manual-pan reload. The baseline trial reports the failed visibility outcome; its source and images remain unchanged.

Reproduce from the Kanso repository:

~~~bash
KANSO_DIST_DIR=/tmp/kanso-v08/dist-iteration4a KANSO_EVIDENCE_DIR=/tmp/kanso-camera-before CANVAS_PHASE=before node tests/canvas-viewport.browser.mjs
KANSO_DIST_DIR=/tmp/kanso-v08/dist-iteration5 KANSO_EVIDENCE_DIR=/tmp/kanso-camera-after CANVAS_PHASE=after node tests/canvas-viewport.browser.mjs
~~~

Each replay creates and removes its own synthetic data and servers. The final source and scoped patch are included. TypeScript and Vite passed; the nine-group active-workspace replay and normal deployment are recorded alongside this report.
