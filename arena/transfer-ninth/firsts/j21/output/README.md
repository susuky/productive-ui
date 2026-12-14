# ASCIIFlow SVG export

Use the editable client in `source/asciiflow-upstream/client`. From the run directory, `node output/source/asciiflow-build.mjs` builds directly to `site/` using the copied dependencies, Source Code Pro and its license. The original input snapshot is unchanged.

With Playwright installed, run `node output/smoke.cjs`, `node output/edge.cjs`, `node output/narrow.cjs` and `node output/shared.cjs` individually from the run directory. Each starts and closes a local HTTP server and Chromium. The most recent narrow menu check is in `menu.log`. The initial failure logs and screenshots remain alongside the successful runs.
