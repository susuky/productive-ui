# Kanso — iteration 14

This implementation follows frozen `daily-final-cold-12`. Its original first verdict is preserved; the separate arithmetic correction records Kanso 93. This folder assigns no new score.

## Result

Short-screen ReadCard now uses one existing canvas toolbar: 返回白板, ReadCard, the existing More menu, and 原筆記. The former empty focus header is removed. Insertion, drawing and Fit actions move into that same More menu during reading. A 390×420 viewport provides a 375 px reading surface, compared with the frozen 264 px surface. The same native card remains at zoom 1 with 16 px body text and unchanged geometry.

The two canvas menus now share an explicit entry in the branded toolbar. 物件操作 opens actions for the object; 儲存與匯出白板 opens the native canvas file/export menu. The unlabeled native hamburger is removed. Operated arrow and file-menu paths use 編輯箭頭, 搜尋白板 and Excalidraw 連結. Native controls use Kanso's UI font and palette.

## Findings addressed

| Frozen-review finding | Implemented change | Operated evidence |
| --- | --- | --- |
| Deep heading could return beneath the sticky formatting toolbar | Anchor capture, restoration and chapter alignment share the actual reading top; toolbar size changes are observed | Earlier `before/after-deep-geometry.json`, final `final-deep-reading-comparison.json`, matched `*-deep-return-*` images |
| Formatting toolbar and bottom navigation consumed short-screen reading space | Mobile document formatting tools appear while the editor is focused; returning through search and reloading produces a reading view without the 53 px format row | `screens/before-final-deep-return-390x420.png`, `screens/after-final-deep-return-390x420.png` |
| ReadCard width-only fitting clipped the final lines | Use available height as well as width, enter the existing focus state, and integrate exit into the canvas toolbar | `screens/before-final-read-card-390x420.png`, `screens/after-final-read-card-390x420.png` |
| Two menu scopes and mixed tool terminology | Explicit object/file actions, existing locale adapter completed, common UI font and colors | `screens/before-final-arrow-context-1440x900.png`, `screens/after-final-object-menu-1440x900.png`, scoped-menu and board-export-menu images |
| Source entry and camera continuity during the new reading flow | Restore the existing persisted selection with the camera; prevent the same resize from overwriting an explicit ReadCard camera | `final-card-return-reload.json`, reading-reload and reading-exit images |

The matched final short-card stage grows 264 → 375 px (+111 px, 42.0%). The only persistent reading chrome is the 45 px canvas toolbar at y=0. Return restores the normal 53 px header and main navigation. The More menu contains the secondary tools without another permanent row.

At 390×420, the final document return has a 309 px surface and no format row, versus 256 px of unobscured text below the frozen 53 px toolbar. The final matched flow retains the same heading top (115.42 px); the earlier desktop-to-mobile replay exposed the frozen occlusion (heading 92.42 px, toolbar bottom 106 px) and verified its repaired alignment (145.42 px).

## Native editing and continuity

The final scene was exported through the real canvas Copy command. `final-scene.json` contains eleven native elements. `final-scene-preservation.json` records equality against the frozen scene for IDs, types, coordinates, dimensions, angles, points, font sizes, text, bound elements, arrow endpoints, containers, groups and custom note metadata. The source card and arrow remain editable native elements.

The final operated sequence selected the card, entered reading, reloaded, opened its original note, returned, and used 返回白板. Camera and selected-element state matched exactly after reload, and 原筆記 remained available both after reload and after returning from the source. A separate native-control sequence reset zoom, zoomed twice to 120%, panned with Space, and reloaded; the full persisted camera and selection matched (`final-manual-camera-reload.json`).

The drawing inspector is retained in explicit drawing mode for native color, stroke, arrow and object controls. Its measured controls stay mounted while hidden in reading mode, so an opacity control is correctly laid out when drawing opens. The paired drawing-mode images document this choice. Pure reading uses the integrated toolbar and hides the drawing inspector. Mobile document formatting tools appear when text or its formatting controls are focused; reading after search/back/reload reclaims the format row.

## Build, checks and deployment

- `npm run build -- --outDir /tmp/kanso-v08/dist-iteration14-final`: passed, including TypeScript (`build.log`).
- Existing `tests/deep-reading-return.browser.mjs`: 11 checks, no failures or page errors. Its independent synthetic fixture covers the document changes; `automated-deep-return/` and `deep-reading-test.log` retain the results.
- Final canvas changes were verified through the operated sequences above, with matched screenshots and exported native data.
- Normal Docker build and `docker compose up -d --no-deps kanso`: exit 0. `kanso-kanso-1` is healthy and retains `/home/nvidia/ping/kanso/data:/data`.
- Container and final fixture both serve `/assets/index-EkcZt_Zb.js`. Public https://kanso.learning-shelf.workers.dev/ displays its Google login gate; `screens/public-login-deployed.png` records the unauthenticated check.

The frozen before build is `/tmp/kanso-v08/dist-iteration13`. Before/after evidence used the same synthetic note and scene content through fixtures 4396/4397 and 4398/4399. Personal production content was not opened.

## Candidate decisions and retained attempts

The first height-aware candidate fit the short card at zoom 0.91954 (about 14.7 px body). It was superseded by reclaiming chrome and keeping 16 px body. The first focus candidate retained a 52 px empty header; its image is preserved as `candidate-focus-empty-header-390x420.png`. The final version moves exit to the existing canvas row and removes that empty row.

An actual focus transition exposed the old resize observer overwriting the new reading camera. `attempt-focus-resize-overwrite-390x420.png` preserves that failure. Reload then exposed omitted selected-element restoration and a missing source entry; the failed image is retained before the final successful reload. Native arrow-menu testing also exposed use of an incorrect center for upward-pointing arrows; the final scoped action uses the native bounds and retains the selected arrow. Harness-only attempts, including stale/ambiguous locators and one fixture-start race, remain in the action trace.

`modified-paths.json` lists the seven exact product paths. `implementation.patch`, `source-before/` and `source-after/` isolate this iteration from existing dirty work. No product-wide staging, reset or commit was performed.
