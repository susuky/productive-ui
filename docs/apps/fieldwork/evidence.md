# From a design to a finished bracelet

[Original request and use](README.md) · [Working design](preview.jpg) · [Browser replay](../../../scripts/verify-fieldwork.mjs)

At 390 × 844 the [two-color check](starter.loomlet.json) downloads without JavaScript. Opening it from Patterns with JavaScript enabled produces the same JSON. Completing A B A leaves 4 A and 5 B. Reopen the browser offline to see B A B, step back and reload. All pattern fields match the export with the corrected row count.

In Chromium at 1350 × 930, a three-bead design with two rows repeated three times needs 18 beads. The two edited slots yield 12 A, 3 C and 3 D. Undo returns the count to 15 A and 3 D. Reload, redo and weave three rows. The saved place is row 4 of 6.

At 320 × 480, start with an empty collection. Importing an invalid file keeps it empty. Importing the desktop JSON restores the same design and progress. Step back to row 3, reload and follow D, A, A through the final repeat.

Independent review found that a wide chart lost its row labels on a phone and a returning tab showed a stale position. The chart now keeps row numbers in view and the two tabs track advances and corrections. A simultaneous save followed by an immediate reload once left 12 of 13 designs. With serialized writes and pending changes restored on reload, each of 24 Chromium repetitions retained the example and all twelve new patterns.
