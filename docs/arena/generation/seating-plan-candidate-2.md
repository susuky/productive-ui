# Maple Hall winter supper

Open candidate/index.html over static HTTP. Select a waiting guest or a seated guest, then an eligible place. The same selection exposes Unseat. Selecting an empty place first opens a guest picker. Each illustrated table shows the place codes, groups and vacancies in a consistent order. A single eligible vacancy gets a direct shortcut.

I compared two arrangements, drew three local SVG scenes, then moved the desktop selection controls above the tables after seeing H4 covered. The phone keeps selection controls at the bottom while the tables scroll.

Chrome 152 checks used keyboard, mouse and touch at 1440×900, 390×640 and 320×480. I seated Kim, swapped the two Ari Lees, reloaded and undid, moved and unseated a guest, and used the vacancy picker. I compared a native download with the original including every field and list position except the intended place updates. I opened that file in a fresh context, continued seating and undid after reload. Attempts at occupied seats and invalid swaps in both directions left the plan unchanged.

The rendered audit and axe returned zero findings for initial and selected states at the three sizes after a seat naming fix. Both 200% text modes kept the page within viewport width. The import accepts this supper's unchanged event and guest data with valid placement edits. Undo stores one prior arrangement on this browser. The short phone requires vertical scrolling to see the later tables.

I also simulated a failed browser write, restored storage, retried, and verified the change after reload. A duplicate-seat import preserved existing work. No unresolved functional defects were observed in these flows.
