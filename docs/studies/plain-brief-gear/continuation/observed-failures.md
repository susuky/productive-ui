# Observed failures and corrections

- Baseline exploration automation initially selected the last button in the DOM, a hidden due filter, and timed out. Changed to the visible named Data and Backup button. This was a selector error; no data changed.

- Initial Return screenshots captured the entrance animation before it settled. Re-captured with Playwright screenshot animations disabled so normal-size review uses the fully painted dialog. The working dialog remained operable throughout.

- First browser audit found the inherited inactive navigation count at 4.47:1 text contrast. Gave the count the existing dark-green accent ink; the following audit checks the corrected active and inactive states.
- At 200% independent text size on a 390 × 540 viewport, the date input extends below the initial scroll-body edge while Confirm and Close remain fully reachable. Verification scrolls the body to the date and note, and records both initial and reached geometry.

- Core-flow verification passed import/export equality, actual return and undo, storage failure/retry, reload, search, archive/restore, IME guard, long draft and new partial return. Its next assertion inspected keyboard focus immediately after Enter, before the existing requestAnimationFrame focus callback. Updated the test to wait for that declared focus destination, then resumed only the remaining keyboard/responsive/offline checks from the already-imported private context. The first attempt report is retained.

- Keyboard traversal exposed an actual boundary issue: after Confirm, Chromium moved focus to BODY/browser chrome for one Tab step before returning to the native dialog. Recorded the 12-step sequence in keyboard-before-repair.json. Added a small first/last-control wrap to the existing dialog key handler; date segments and normal field order stay native. Replaying forward and reverse Tab verifies the repair.

- Forward/reverse Tab and all three normal-size phone viewports passed after the focus repair. The enlarged-date check sampled immediately after dispatching wheel input: initial and reached rectangles were identical (scroll had not painted). Added a wait for the actual scroll offset, then resumed at enlargement/offline only. The report retains the initial clipped date and the reached date geometry separately.

- An early import exploration captured the page before asynchronous file reading produced its confirmation dialog. The subsequent import waited for the visible confirmation button and completed the normal action; before/after work uses that confirmed import.

## Final state

The repaired keyboard boundary, short-phone controls, independently enlarged text, actual date/note scrolling, offline reload and offline save all pass. No browser page errors were recorded. The full repository checker returned 1 while other repository work was active; the parent task owns that gate. No unrelated check output was read.
