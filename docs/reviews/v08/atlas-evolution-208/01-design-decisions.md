# Design decisions and primary references

## Target

Training Atlas is a daily working application. The first screen should make the user's next useful action clear, show the actual session and its progress, and let surrounding history fit into the same visual rhythm. The original full fixture was retained throughout the comparison.

The current-source baseline had concurrent user appearance work. Graphite remains the default, and Atlas was selected through the native Appearance interface for the light comparisons. No preference was forced in application code.

## Oil UI attribution and operated examples

Primary references requested by the user:

- [Oil UI](https://ui.oiloil.org/en/)
- [Oil UI source repository](https://github.com/oil-oil/oil-ui)
- [Vesper original brief](https://ui.oiloil.org/en/works/vesper/)
- [Pulse original brief](https://ui.oiloil.org/en/works/pulse/)

Both original briefs were read. The selected working examples were operated rather than inferred from gallery thumbnails.

| Example | Actual operations | Transferable observation |
| --- | --- | --- |
| [Vesper live workspace](https://oil-ui-gallery.vercel.app/works/vesper/live/index.html) | Opened the Lumina AI invoice detail, dismissed it, opened command search with Ctrl+K, entered a usage query, and followed the result. | Aligned content and quiet separators give dense work a clear hierarchy. The detail surface belongs to the same palette as its workspace. A task can be prominent without giving every action a separate full-width row. |
| [Pulse live application](https://oil-ui-gallery.vercel.app/works/pulse/live/index.html?screen=today) | Moved through Today, Run, and This Week. | A stable date/period context supports distinct daily and historical tasks. The current activity deserves a clear entry point; secondary analysis can remain discoverable around it. |

Evidence captures are `oil-vesper-overview/detail/command` and `oil-pulse-today/run/week` under the evidence screens directory. The personally viewed ledger distinguishes operated captures from images opened for visual inspection. No model ranking or benchmark comparison was performed.

## Two directions explored

Two live CSS directions were rendered on the same captured current application before selecting the implementation.

- **Daily desk:** a quieter date header, a compact strip for entirely absent health readings, a strong active-session card, earlier primary action, and supporting log/progress in aligned regions.
- **Training sheet:** a denser, flatter training record treatment with less visual emphasis on the active session container.

The daily desk direction was selected because the current session remains recognizable on both desktop and a narrow phone, and Continue workout has a stable visual home. The training sheet experiment remains preserved as `direction-b-training-sheet-desktop.png`; selected direction captures are `direction-a-daily-desk-desktop.png` and `direction-a-daily-desk-390.png`.

The selected implementation changes hierarchy and spacing around real content. It does not add onboarding prose, explanatory labels, or another row of secondary navigation.

## Composition decisions

### Daily workspace

The active session title and primary action precede the workout advice and progress detail. An entirely absent health hero uses a compact, quiet layout. Populated health data retains its existing component behavior. HRV and resting heart rate use quieter supporting treatment, and the real log and progress sections occupy the available desktop columns.

The native first-workout state has controlled headline sizing, a content-width primary action, a continuous surface, and its existing setup links. Its original entry points remain intact.

The measured current-source comparison places Continue workout at y373 instead of y753 on desktop, and y333 instead of y608 at 390 px. Exact values and full control rectangles are preserved in `matched-primary-control-metrics.json`.

Root identified a further opportunity to remove the remaining all-missing health space entirely, including the empty supporting vitals. Root owns that subsequent integration change; this patch is frozen.

### Plans

A full narrative note should be available when reading the plan. Starting a session should be possible before reading it. The existing action row now contains Start workout, Notes, edit, and delete. Notes opens the complete text in a dialog. Target order, notes, prescriptions, and the native data model remain intact.

### Attachments

The filename, thumbnail, byte count, annotation, and actions each have a consistent place. Preview is a native button; the file chooser keeps a native file input with an accessible purpose; capture uses a compact camera icon in the existing row. Annotation and remove controls keep usable targets. Full filenames wrap rather than being silently truncated.

The preview uses the original media Blob and adds an original-download link. Loading a preview brings that existing region into view, including after the original bench attachment's long annotation. Light and dark attachments use the current semantic theme variables.

### Enlarged text

Desktop navigation width responds to actual enlarged descendant text rather than relying on the unchanged root rem. Icon and text occupy a grid so a label does not fall beneath its own icon. Food and nutrition wraps as words, while Training Atlas remains one readable line.

At 320 px, the bottom navigation may scroll horizontally to retain enlarged words. The document itself remains within the viewport. The test enlarged actual computed descendant font sizes to 2× while preserving the root at 16 px; it did not simulate the result by changing only a root variable.

## Scope attribution

The existing appearance initialization, default Graphite preference, theme presets, foundation tokens, and body/portal theme mechanism were captured from the actual source and preserved. Their pre-existing light-dialog improvement is not credited to 208. This patch styles the changed components through that mechanism and improves the layout around them.
