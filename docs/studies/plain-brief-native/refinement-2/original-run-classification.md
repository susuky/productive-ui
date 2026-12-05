# Original refinement 2 run classification

## 47568402917 — controller readiness

The native build succeeded. The before shell stage used a fixed one-second sleep followed by a localhost health request, which returned connection refused before XCTest started. Both after stages were skipped. The initial workflow had continue-on-error on native stages and reported a green workflow. The parent retained the original archive, changed health observation to bounded curl retries, and removed the three continue-on-error settings in 58bbd10e5b23e0e661572186935761da5f300cd2. Cleanup and artifact retention remain unconditional.

## 47569559787 — controller startup

The before journey passed 2/2 tests in 308.761 seconds. In the after stage the host-start event was written, but no host-ready event followed and health observation timed out before XCTest. The workflow reported failure. The parent retained the complete original archive and changed loopback server binding in d86c1ab2055a73c875fced81fae289d70649a9ff. The old log does not identify the exact startup blocking operation; the subsequent run records successful readiness in both stages.

## 47572409743 — original read side effect and native clearing gesture

The native build succeeded and the before journey passed 2/2 tests in 425.295 seconds. Both controllers recorded host-ready and successful health responses. The after suite executed and failed two cases; the largest-text stage was skipped.

The direct-search case first requested the original expected visit title through /clipboard. That helper unnecessarily invoked simctl pbcopy while only reading the fixture; simctl returned NSPOSIXErrorDomain code 60 (operation timed out), so the test stopped before entering its query. Expected-value reads now use /original without changing the simulator clipboard. Actual native paste still uses /clipboard; an explicitly observed code-60 result can be retried once, with both attempts recorded.

The edit case successfully opened the matching work, used the exhibition toolbar to jump to existing works, and entered the complete edited title and artist. The old clear helper did not find Select All while note focus/keyboard was transitioning. It then issued backward deletes from the middle of the old note, leaving the old body suffix. The complete-input assertion correctly failed before Save. Original video frames at 112 and 114 seconds show the focus transition and caret position. The saved work remains unchanged; an incomplete edited draft is retained in the original data.

The recovery uses the visible native Write Note action, waits for the software keyboard, places the caret in the blank trailing area of this fully visible current note, and requires the field to be empty before pasting the complete new original. Full-value and ID/relation assertions remain in place. Product source is unchanged by these harness repairs.

Original test logs, all exported attachments, snapshots and full raw archives are retained. Original archives are listed only by path and size in the final manifest.
