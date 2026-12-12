# Path alternatives, candidate 1

Built and tested the supplied Angular editor. Serve `candidate/upstream/dist/svg-path-editor/browser/` as the HTTP root.

## Changes

- The inspector offers Save version and a list with outline previews, matching editor state, Compare or Hide, and Restore. The first saved path becomes the comparison. The amber dashed outline shares the live canvas transform and ignores pointer events. Export continues to receive just the editor path.
- Named copies keep the entered SVG path data in browser storage independently of ordinary Save and the working path. Repeated names after trimming and case folding prompt a correction. Restore uses the editor's history and clears the ordinary save name. A failed version write retains the name for retry.
- Phones have a lower Path and Versions panel. With the editor open, measured canvas rectangles went from zero width in the original to 390 × 403 and 320 × 302, with 1130 × 900 on desktop. The original toolbar, command controls and project links are retained. First ordinary Save now refreshes Open immediately.
- Marked changed upstream files and retained the supplied attribution, license and local assets.

## Verification

- Development build without source maps, lint and all 57 Angular tests passed, including two added tests. The headless unit environment logged Material icon loading errors. Chrome rendered the local icons.
- Chrome 152.0.7977.82 with isolated loopback contexts at 1440 × 900, 390 × 640 and 320 × 480. Used keyboard controls on desktop and touch actions on phones. Exercised the notch sample, two named versions, duplicate correction, comparison, zoom, restore, undo/redo, a further edit, reload, and restoration of both saved drawings. All three downloaded SVGs had one path with the selected 45.375 quadratic control value, the original 8.5 and 87.5 coordinates, and no reference or guides.
- At all sizes, forced a failed version write and retried, edited a command to 37.5625, panned, dragged the control point, reopened an ordinary saved path and checked Escape and reload. The first Open attempt exposed a stale disabled button, fixed and replayed successfully. The first 320px toggle assertion ran before rendering completed. Waiting for the comparison element to disappear resolved the timing issue.
- Rendered audit of the version area and full-page axe on the populated state reported no findings in the final pass. Inspected regular and doubled text with and without root enlargement. At doubled text the short phone needs vertical scrolling in the panel. The compact canvas reference truncates long labels while the list wraps them.

## Scope and timing

Copies live in this browser origin. The sample was tested through a reload in the same context. No other client or device sync is provided. Time includes initial inspection, builds, self-tests and connector waits. No work stoppages. A preliminary baseline used the bundled Chromium before repeating it in the specified installed Chrome. Browser sessions and temporary servers closed after each run.
