# Kanso v08 · Iteration 4

## Result

The note workspace now keeps navigation and confirmed saving in the first row. Infrequent note controls share the existing “更多操作” menu. The final production service is running and healthy at port 4310, with the original /home/nvidia/ping/kanso/data → /data bind mount.

The desktop note action cluster drops from 10 visible controls to 5. The phone header drops from 7 controls to 5 and displays a readable 12px “已儲存” label. No additional permanent row was introduced.

## Implemented

- Moved favorite, version history, backlinks, heading collapse, and work-mode presets into the existing note overflow.
- Preserved a direct heading restore button when the heading is collapsed.
- Kept AI on desktop and through its existing keyboard shortcut; the phone entry is in the same overflow.
- Kept mention notifications and device presence available.
- Kept each menu action's state, including favorite and selected work mode.
- Embedded work modes expand inside the menu's own scroll region, preserving browse, write, research, comparison, graph, navigation, list, and saved arrangements.
- Made the overflow 220px wide, gave phone commands 44px hit areas, and bounded the short-phone menu above the mobile dock.
- Preserved touch-accessible save detail and retry. The 320px touch replay measured the offline status at 100 × 44px and successfully opened its explanation.

The infrequent actions require one additional menu-opening action. Document typography, reading measure, title/tag geometry, editor formatting, and source views were preserved.

## Matched observation

Fixture: an original synthetic notebook and a 45-section document titled “Attention：讓資訊找到彼此”, with the same tags, title, first scroll position, fonts, selected note, and single-device state.

| Viewport | All visible header controls, before → after | Toolbar height, before → after | First paragraph Y, before → after |
| --- | --- | --- | --- |
| 1440 × 960 | 17 → 12 | 48 → 48px | 220 → 220px |
| 390 × 640 | 7 → 5 | 53 → 53px | 253 → 253px |
| 320 × 568 | 7 → 5 | 53 → 53px | 253 → 253px |
| 390 × 360 | 7 → 5 | 53 → 53px | 253 → 253px |

The visible gain is less competition among controls and an explicit save state. Reading area and first-paragraph position remain the same. Geometry and reachability details are in before/results.json, after/results.json, and summary.json; the measureWorkspace output is clipped geometry with sampled pointer reachability, not painted pixel area.

Matched normal and open-menu screenshots for all four viewports are in before/ and after/. Final images were inspected at normal size, including 320 × 568 and the 390 × 360 menu.

## Verification

TypeScript and Vite completed successfully against /tmp/kanso-v08/dist-iteration4.

### New focused toolbar regression — 11 passed

1. Favorite survives reload; Escape returns to the overflow trigger.
2. History and backlinks open, then return keyboard focus to the trigger.
3. Heading collapse retains a direct restore action.
4. Work-mode writing, research, comparison and browse complete.
5. The note-menu graph route opens the original source note.
6. The AI keyboard shortcut remains available.
7. The 390 × 640 menu scrolls to a reachable 44px history action.
8. The 320 × 568 menu scrolls to a reachable 44px history action.
9. The 390 × 360 menu remains above the dock and exposes the same action.
10. Short-phone AI and work mode remain usable through the overflow.
11. A real Playwright touch event opens save detail at 320px; reconnection and reload retain the edit.

### Existing active-workspace regression — 9 passed

- Search opens a readable note and preserves previous list preference and reload behavior.
- Database opening does not retain an unrelated canvas column.
- Mobile metadata, tags and edited progress persist after reload.
- Short-phone offline status exposes touch feedback and reconnects.
- Server-rejected metadata saving exposes retry and retains the title.
- A 45-section document survives editing, immediate departure, return and reload.
- Canvas note cards remain readable through five consecutive viewport changes.
- Canvas source opening and reversible drawing tools remain available.
- Quick-capture close/reopen retains its draft; Save is reachable at 390 × 360.

Canvas readings remain 320px card width with 20/16px title/excerpt at scale 1, and 288px with 18/14.4px at the 320px viewport.

Page errors: none in matched captures, the focused toolbar regression, or active-workspace regression.

### Rendered audit

auditInterface reports no findings for the changed toolbar or note menu at all four viewports, and none for the home content. The script records home painted-background cases separately in audit.json.

The broader active-note audit retains two existing findings outside this change: the desktop tag input has a 23px rectangle against the script's 24px threshold, and the BlockNote editor's generated textbox lacks an accessible name. Both are recorded in audit.json; neither is presented as a passed audit.

## Production and cleanup

Normal Docker Compose build and service recreation completed successfully. /api/health returned HTTP 200 with ok: true; the container reports running / healthy. The original data mount is unchanged. Details are in production-result.json and deploy.log.

Owned fixture servers at 4350/4351 were closed, and every owned Playwright browser was closed. Supplied previews, reviewer fixtures, and the production service were preserved.

## Source scope

- src/App.tsx
- src/components/WorkspaceEditors.tsx
- src/components/active-workspace.css
- tests/note-toolbar.browser.mjs

The exact pre-edit versions are in baseline/; final scoped source is in source/; source.patch is relative to that captured dirty-workspace baseline. No broad reset, staging, or commit was performed. Reproduction commands are in replay.md.

## Final accessibility follow-up

The two recorded note-audit findings were subsequently repaired and the same four-size audit repeated. [Exact follow-up, source and observations](accessibility-followup/README.md) retain the original result and the final empty findings. The final build is dist-iteration4a.
