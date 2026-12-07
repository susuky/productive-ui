# Actual 143 — bounded affected replay

## Exact runtime

Frontend: `/home/nvidia/ping/productive-ui/.artifacts/release-integration-143/dist-integrated-actual`.

The same managed driver launched an owned child runtime using the unchanged actual backend. Main HTTP/WebSocket port 24284, preview port 24285, existing isolated native-import workspace, new persistent profile. No further import was performed. Provenance: `evidence/v08/kanso-evolution-140/actual143-runtime-provenance.json`.

This replay is separate from the frozen 140 candidate. It covers the concurrent mobile navigation selector change and the affected editor/header/menu at 390×480.

## Observed results

| Control/state | Normal | Actual 200% text |
| --- | --- | --- |
| All five main navigation buttons | 44px high; all five actually clicked, route changed and drawer closed | 47px high; all five actually clicked, route changed and drawer closed |
| Navigation type | 13px / 19.5px line-height | 26px / 39px line-height |
| Main editor header | 53px | 53px |
| Main body start | y 156.296875px | y 315.59375px |
| Mobile dock | 58px high, top 422px | 71.40625px high, top 408.59375px |
| Note menu end | Last command entirely above dock | Menu bottom 392px; last command bottom 386.03125px |
| Nested note location | Native title and notebook selected through existing controls | Full current notebook “現場原始記錄”; complete ancestry and note names in the existing location popover |

The five navigation actions were All notes, Course Hub, Inbox, Recent and Favorites. Existing drawer scrolling brought lower entries fully into view before checking/clicking. The actual navigation URL and visible destination text are recorded for each of the ten clicks.

All 14 visible top-level note-menu command/summary targets were individually scrolled into view, enabled, pointer-events active and hit at their centers. The final command remained 22.5625px above the dock. The new editor and newly opened menus were independently measured and scaled; all finite original font sizes and line heights were doubled, root stayed 16px and zoom stayed 1. The main note's complete 2650-character text matched after Reload and native reopening. No pageerror event was observed.

## Exact screenshots

All images are in `evidence/v08/kanso-evolution-140/`.

| Image | State |
| --- | --- |
| actual143-01-navigation-normal.png | Normal short-screen navigation |
| actual143-02-navigation-200.png | Newly opened navigation, actual 200% text |
| actual143-03-editor-normal.png | Main note, normal short-screen editor |
| actual143-04-menu-end-normal.png | Normal note menu at its end |
| actual143-05-editor-200.png | Main editor after Reload/native reopen, actual 200% text |
| actual143-06-menu-end-200.png | Newly mounted menu at its end, actual 200% text |
| actual143-07-nested-editor-200.png | Newly mounted nested note with complete current notebook |
| actual143-08-location-menu-200.png | Existing location switcher showing full ancestry/note names |

The builder visually inspected 02, 05 and 06. Actual measurements, all control clicks/targets, full note checks and exact runtime path are in `actual143-affected-replay.json`; per-mount font metrics are in the actual143-*-font-metrics JSONs.

Initial native collection state and harness timing failures remain as actual143-00 and first-attempt script/driver trace. The corrected run continued the same browser and runtime; it did not repeat import or native data edits.

## Closeout

Owned runtime PID 2011074 was normally terminated/waited; all nine browser PIDs disappeared. The replay profile and remaining native workspace were removed. Ports 24284–24287 were closed; shared 19544 stayed open. Root filesystem 76%.

Managed driver `e8f8dcdfcc5d48cf81b4ed3941092b18` received EOF, completed exit 0 and was drained to cursor 208491 with has_more=false. Logs and cleanup: `managed-final-driver.log`, `managed-process-closeout.json`, `cleanup-final.json`.
