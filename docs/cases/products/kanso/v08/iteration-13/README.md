# Kanso — iteration 13

## Outcome

Short-phone canvas reading gains **65px** without reducing card text or touch targets. At 390×420 the actual drawing stage is now 264px high, up from 199px. The 246px source card fits when Read card is used.

The original daily review remains **97/100**, frozen before source inspection. Its operated long-note and linked-canvas scope was judged world-class; its three-point deduction concerned the short-phone reading space. This file records the subsequent local fix and verification.

## Changes

At widths up to 760px and heights up to 450px, the active canvas title is carried by the existing mobile tab button. The canvas's separate document-title band is hidden, and vertical canvas-tool padding is removed. The tab button still opens the existing tab menu, including Rename. The card's font, camera logic, source-opening behavior and 44px controls are unchanged.

The selector is limited to the primary canvas title. Desktop, taller phones and document headings use their existing layout. The exact three-file delta is in [changes.patch](changes.patch); source-before and source-after retain both versions.

## Matched evidence

| 390×420 Read card | Before | After |
| --- | --- | --- |
| Same source card, same fictional content | [iteration 12](before/matched-canvas-short-read.png) | [iteration 13](after/matched-canvas-short-read.png) |
| Stage top | 163px | 98px |
| Stage height | 199px | 264px |
| Viewport area occupied by the stage | 47.38% | 62.86% |

The before browser context loaded frozen iteration-12 HTML/assets at the same isolated fixture origin. Both builds used the same fictional note data and the same Fit → select second source card → Read card actions. [matched-geometry.json](matched-geometry.json) contains the actual geometry and pointer sample results.

The frozen builds remain at /tmp/kanso-v08/dist-iteration12 and /tmp/kanso-v08/dist-iteration13.

## Verification

- Fit still shows both source cards and their arrow at 1440×900, 390×640 and 320×568.
- Desktop deliberate 90% zoom and pan returned unchanged after opening a source and using app history.
- On 390×640, Read card followed by source opening and browser Back preserved the saved camera.
- On 390×420, a deliberate pan, source edit, contextual app Back and reload preserved scrollX, scrollY and zoom. The source edit appeared on the card.
- No horizontal page overflow occurred at the tested sizes.
- The changed title and toolbar remain in existing rows. The new title text measured 13px; the stage was fully within the viewport and fully reachable in the 5×5 pointer sample.
- npm run build, its TypeScript check and Docker Compose build passed.
- The rendered audit recorded the existing four 11px bottom-navigation captions. It reported no contrast, control-name, target-size or overflow findings on the captured short canvas.
- The before/after evidence retains failed automation probes. An unselected card correctly disabled Read; selecting it enabled the action. One camera assertion sampled the debounced stored viewport before Read had persisted, and the repeat after persistence matched exactly. Neither changed the implementation or the frozen review score.

## Normal deployment

Docker Compose rebuilt and recreated only the normal kanso service. Existing environment values matched the compose configuration, and the original **/home/nvidia/ping/kanso/data:/data** bind mount was retained. The container is running and healthy. Port 4310 returns **index-BuOM2UkN.js**; /api/health returns 200.

The public https://kanso.learning-shelf.workers.dev/ entry returns the existing Google login page with HTTP 200. No production note was opened or edited. The complete release record is in [provenance.json](provenance.json).

## Fresh reviewer fixture

Use a fresh fictional data directory. Run this as a child of the reviewer's existing captured worker, and close only that child after review:

```sh
env KANSO_V08_DIST=/tmp/kanso-v08/dist-iteration13 KANSO_V08_DATA=/tmp/kanso-v08/iteration13-REVIEWER_UNIQUE KANSO_V08_PORT=4396 KANSO_V08_PREVIEW=4397 node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-13/fixture.mjs
```

Frontend: http://127.0.0.1:4396. HTML sandbox: http://127.0.0.1:4397. The fresh dataset has 14 fictional notes, Reading List, a 45-section long note at ?note=v12-attention, and an empty canvas. The source-note IDs retain their fixture names so the long passage remains long-heading-35 / long-text-35.

Use a new browser context. The fixture database is separate from the normal Docker data bind.
