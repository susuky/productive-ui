# Kanso126 — actual frontend integration

The twelve frozen frontend files from [evolution126](../../kanso-evolution-126/REPORT.md) were integrated into the actual Kanso project. The actual TypeScript project build exited 0 in 1.466 seconds and Vite exited 0 in 3.387 seconds. The candidate-only Vite configuration was excluded.

[Open Kanso](https://kanso.learning-shelf.workers.dev/) · [exact source patch](actual-source.patch) · [implementation and native proof](../../kanso-evolution-126/REPORT.md)

## Delivered behavior

The writing view combines the native notebook tree and list with a clear manuscript. The compact first-note title entry creates no data while typing and creates one real note on submission. Mobile navigation remains available while editing. The image chooser inserts an image directly, with filename, caption, width and alignment in the existing optional controls. Native relationship creation opens from the writing context.

The existing complete-workspace download now retains a native archive for offline export. Normal online changes refresh it. Offline export combines that snapshot with the current local note state and the operated local draft types. The exact cache scope and refresh timing are recorded in the implementation report.

The actual **87,304-byte offline archive** was imported through the original importer into a fresh workspace. All four full notes, four document binaries, eight version binaries, two original attachment byte sequences, relationships and the authored display name were preserved. A separate media/relation transfer preserved five document binaries, eight versions and four attachment byte sequences. Native attachment path remapping and the corresponding Markdown reference changes remain explicitly recorded.

## Deployment evidence

The current entry is `index-CaT7nzFn.js` with `index-CvJLxZet.css`. Every file in the built assets directory was requested from the existing upstream service and compared directly with its built bytes. The same container, PID, start time, environment and mounts remained active; no backend or database change was made.

The public URL observation at **2026-12-07 00:59:06 UTC** returned HTTP200 and the existing **Kanso 登入** gateway with no page errors. Authenticated product operations were exercised in isolated workspaces using the same frontend build. The full report distinguishes the initial matched matrix from later source-specific and final build08 checks.

[Actual integration, build and deployment records](https://github.com/susuky/productive-ui/tree/main/evidence/v08/release-checks/integration-133) preserve all twelve before/after source files and the actual served-asset results. A fresh independent reviewer received this exact distribution with their own workload and preregistered rubric.
