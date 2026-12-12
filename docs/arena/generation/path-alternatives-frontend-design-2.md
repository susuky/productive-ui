# Path alternatives in SvgPathEditor

Frozen on 2026-12-12T09:07:01+00:00 after 579 wall-clock seconds, including reading, edits, builds, tool waits and browser checks. Started 2026-12-12T08:57:22+00:00. No interruptions. Model gpt-6.3-astra at max reasoning. Token, cost and model-only generation measurements are unavailable.

## Implementation

The Angular editor keeps named path strings in a separate localStorage collection. A new version captures the current path. Reusing a trimmed name, including a case-only change, keeps the existing version and focuses the name field for correction. Restore reparses the saved string into the working editor and retains undo history. Save and Open use the original path library, with reactive availability of Open after a save.

The solid blue working path and dashed rose reference share the editor SVG and viewBox. The reference ignores pointer events. The first selection of a different reference fits both shapes unless the viewport is locked. The same comparison can then be hidden and shown at the current zoom. A top legend doubles as a visibility control. The sidebar becomes a collapsible bottom panel on narrow screens.

## Checks

Built in candidate/upstream with npm run build -- --configuration development --source-map=false. Served upstream/dist/svg-path-editor/browser/ as the HTTP root via an ephemeral Node loopback server. The entry is upstream/dist/svg-path-editor/browser/index.html. Checked with Playwright and Chrome 152.0.7977.82. Browser contexts, browser and server closed.

| Viewport | Input | Canvas with panel | Canvas collapsed | Result |
| --- | --- | --- | --- | --- |
| 1440 × 900 | Mouse and keyboard | 1080 × 844 | 1440 × 844 | Pass |
| 390 × 640 | Touch emulation | 390 × 310 | 390 × 548 | Pass |
| 320 × 480 | Touch emulation | 320 × 221 | 320 × 388 | Pass |

At every size, pasted the notch geometry, saved Original and Deep cut, corrected a duplicate name, rejected blank names and malformed paths, switched references, toggled visibility at zoom, panned, dragged the curve control, fit the drawing, restored both versions, edited a command, used undo and redo, saved and reopened a regular path, reloaded, restored the saved alternatives and downloaded Deep cut.svg with comparison enabled. The download contained just the selected path, retaining 47.125678 and excluding guides and the original 25.25 reference. Desktop checks also used Enter to save, Space and Enter to compare, and Tab and Enter to restore.

Initial checks exposed incorrect bounds from SVGRect edge access and stale Open availability. Both fixes passed the repeated flows. Screenshots informed the fit margins and touch layout.

## Scope

Versions remain in the same browser origin. One reference displays at a time. Reload retains the saved choices and starts with the overlay off. Touch checks used Chrome emulation. No physical phone, printer or cross-browser run was performed.
