# Release queue — completed

## Task contract

Find a blocked deployment → inspect its note → assign a colleague → save → return to the same queue. Start with the original eight releases. Preserve records, search, all status filters, archive, undo, restore, and CSV export. Saved assignments survive reload. Target viewports: desktop 1440 × 900 and phone 390 × 640; also checked desktop 1440 × 640.

## Changes

- Replaced the tall introduction and welcome panel with a compact heading, active/blocked counts, and the existing export action. Search and status controls remain directly available.
- Used a stable desktop queue/detail split, aligned service and owner information, and explicit status badges. Kept readable 14 px release titles.
- On phones, selecting a release opens its detail view. Back to queue and Escape restore the filter, selected row, focus, and scroll position. Keyboard activation on desktop moves focus to the owner control.
- Persisted owner changes to localStorage before showing “Saved locally.” Failed writes retain the entered owner and display the failure beside Save.
- Corrected undo to restore the previous record and restore to preserve the release's pre-archive status. Owner drafts survive switching between releases.
- Preserved all eight original records and descriptions. The app remains a single offline-capable index.html with no external assets or services.

## Actions actually exercised

Before editing, launched the original app in isolated headless Chrome. Filtered Blocked, opened Billing worker retry, assigned Mina, saved, and reloaded: owner reverted to Alex. Archived that blocked record and clicked Undo: status changed incorrectly to Ready. Captured desktop and phone screenshots.

After editing, replayed assignment and reload successfully; retained the Blocked filter and selection. Exercised all four status filters, service and release-ID searches, a search with no results, Clear filters, archive → undo, archive → Archived filter → restore, and a real CSV download containing the header and all eight records. Switched releases with an unsaved assignment and returned to the retained draft.

At 390 × 640, activated a release with Enter, changed the owner using ArrowUp, saved with Tab/Enter, returned using Escape, and verified restored focus and filter. Reload confirmed the keyboard-saved owner. Opened a release from a queue scrolled to 200 px and returned using Back to queue; scroll remained 200 px. The Save button was visible at y = 479.25, within the phone viewport. Simulated a storage write failure and verified the draft stayed visible, the UI reported failure, and the stored owner remained unchanged after reload.

`node verify.cjs` passes all the above regression checks with zero page errors. It uses the preinstalled Playwright and Chrome, closes its isolated browser, and does not change app source or default records.

## Matched layout evidence

Measurements use 100% zoom, the original eight records, and initial scroll. The bundled skill workspace meter was used after editing. Initial measurements were captured before editing with browser DOM geometry.

| Viewport | Queue start before | Queue start after | After workspace height | Fully visible rows before → after |
| --- | ---: | ---: | ---: | ---: |
| 1440 × 900 | 384 px | 194 px | 706 px | 5 → 8 |
| 390 × 640 | 392.5 px | 174 px | 466 px | 2 → 5 |

No horizontal overflow on either target. At 1440 × 640 there is no page overflow and Save remains visible. Inspected the rendered desktop and mobile detail screenshots. Screenshot files: before-desktop.png, after-desktop.png, before-mobile.png, after-mobile.png, and after-mobile-detail.png. test-export.csv is the exercised download.
