# Run 04 — completed persistence observations and capture failure

Native run 47537835398 used commit 5fbe7804437a133c00ef58d14db352a885ed95b0. Exact original draft body and title survived termination and recovery. Saving and relaunching reached the saved reading screen, whose accessibility text includes the full original final marker.

The normal test stopped on a screenshot request after two reading swipes: XCUITest reported a screenshot timeout after about 84 seconds waiting. The cause is not assigned to data persistence. The following AX5 test opened the saved reading page; the reviewer had assumed a library SearchField and accessed its value without checking existence. Both raw failures remain retained.

The follow-up preserves original input and content assertions. It moves the normal reading-end observation after search and work retrieval so a capture failure cannot prevent those meaningful tasks, and checks whether a search field exists before clearing it. A fresh CI runner recreates the same content through real UI as setup. No application changes, data injection, or modified success thresholds are introduced.
