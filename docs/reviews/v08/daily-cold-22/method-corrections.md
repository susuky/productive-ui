# Measurement and interaction corrections

This record preserves failed tooling observations and states how they affect the review. Original action files, event logs, screenshots and raw output remain in evidence/v08/daily-cold-22/. No product source was modified.

## Kanso rich text: inline instrumentation and foreground timing

The first note matrix produced a screenshot timeout (07-note-text-matrix-original-raw.log). The inline resize attempt in 10-note-2x-* initially reported three rich text nodes at 17 px instead of 34 px. A subsequent probe (11-text-probe.json) showed that those original nodes were disconnected and replaced; the replacement nodes computed 34 px font and 51 px numeric line height after settling. A font-size transition and background-tab animation timing affected the measurement. These observations are excluded from product-defect scoring.

The corrected method uses a stylesheet with a selector for each current HTMLElement, including HTML. It measures the ordinary computed font size and line height, applies exactly twice each numeric value, preserves nonnumeric normal line height, waits for the visible foreground page to settle, and checks every current node. Replaced nodes are remeasured. The corrected five-size note matrix is 12b-note-2x-*-measure.json. All measurements have zero failures and zero unmeasured replacement nodes. The same method was reapplied after real typing and Undo (13-note-2x-after-input-rebaseline.json).

## Native canvas controls

Calling Playwright radio.check on the native rectangle radio failed because its visible icon covers the small underlying input. The raw failure is 16-native-draw-raw.log. Clicking the visible tool with real mouse coordinates selected it, and drawing and text entry then worked. This is recorded as an automation-target correction, with no deduction for an unusable product control.

## Native canvas responsive replacement

At 1024 × 768, doubling the long board title reduces canvas height and causes the native canvas toolbar to replace its desktop nodes with its compact layout. The first 20-board-2x-1024x768 measurement correctly flagged 77 replacement nodes. Restoring ordinary styles, measuring the current replacement nodes, and reapplying exact doubling synchronously produced 22-canvas-1024-rebaseline.json: 740 current HTMLElements, zero replacements, zero failures; the HTML root is 16 → 32 px and normal → normal.

The command that saved this corrected file then failed while printing a nonexistent summary key named count. The saved complete measurement is valid; the failure and screenshot remain in 22-canvas-native-operation-raw.log and 22-canvas-native-operation-raw-error.*. This exception did not originate from Kanso.

## Atlas plan editor: retained product failure

Atlas's enlarged-text lesson editor at 390 × 420 was reproduced with real pointer and wheel actions. A 208 px sticky section heading covers the 64 px scrolling form viewport; hit testing returns the heading over the intended weight input. Scrolling changes scrollTop but does not expose an operable field. Restoring ordinary text size permits entering the same data and saving. The original timeout and real-pointer reproduction are retained in atlas/17-plan-2x-original-raw.log and atlas/18-plan-2x-pointer-reproduction.json. This is a product accessibility failure and remains in the verdict evidence.
