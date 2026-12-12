# Path alternatives

Serve candidate/upstream/dist/svg-path-editor/browser/ at the HTTP root and open index.html. Source changes are marked in candidate/upstream/src/. The upstream engine, local fonts and licensing remain in place.

Versions stores immutable named path strings in this browser, separate from native Save and Open. Trimmed, normalized names are unique ignoring case. Compare controls all visible references, and the eye controls individual ones. Colored thumbnails share a bounding box. Their captions show a differing command value when possible. Dashed, noninteractive paths share the canvas viewBox with the editable teal path. Restore parses a fresh working copy through the native history. Export receives the current path only. The phone layout puts path tools or the version list below the artwork. The original 320px layout measured zero canvas width with the inspector open.

## Observed checks

- Development build succeeded. All 55 existing tests passed. The additional regression journeys in journey.cjs and audits.cjs ran against temporary loopback servers with Chrome. Browsers and servers closed when each script completed.
- At 1440 × 900, 390 × 640 and 320 × 480 pasted the fixture, saved Original, changed Q y1 from 25.25 to 42.875 through the command input, rejected a case/space duplicate and saved Deep notch. Toggled Compare, exercised zoom, compared screen scale, restored, undid, redid, edited a copy, reloaded and restored both versions. Inspected each download. Each contained one path with the exact deeper decimal outline. Screenshots and the three SVGs are in this run directory.
- Desktop checks included keyboard naming, point dragging, pan, native Save followed immediately by Clear and Open, another tab saving a version and a failed version write with successful retry. Fixed the native save callback capturing the later cleared value, and made Open update after the first named save. The final rerun passed. Earlier diagnostic logs capture interim failures.
- Rendered audit had no findings in the exercised desktop and short phone states. Both text enlargement modes kept version and toolbar rows within their measured widths. Axe reported the missing page-level h1 in the editor. See audit-log.txt, journey.log and test-log.txt for final results.

## Limits

Storage uses the current browser origin. This workflow keeps saved versions immutable and offers no deletion or renaming. Names and outlines remain local. Mobile checks used Chrome touch emulation. The soft target was exceeded while fixing the native Save race and rerunning browser and project checks. No interruptions.
