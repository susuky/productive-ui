# Path alternatives in SvgPathEditor

Run `path-alternatives-frontend-design-1` is complete. The working source is in `candidate/upstream`. Serve `candidate/upstream/dist/svg-path-editor/browser/` as the HTTP root.

## What changed

The editor now saves named copies of the exact Path field to a separate browser storage entry. Versions include outline previews and individual Compare, Restore and Remove controls. Empty names and collisions after case and whitespace normalization return focus for correction. Removal offers cancellation and requires confirmation. Restore reloads the Angular editor's working model and participates in undo and redo. The normal Save and Open dialog flow remains separate. I made the availability of Open reactive after the first normal save.

I chose a single dashed amber reference over the solid mint working path. Both use the canvas SVG's coordinates and fit to their combined bounds. A notched outline in the toolbar echoes this line key. A vertical tool rail gives way to switchable bottom panels on phones so the comparison remains visible while editing. The editor uses its bundled fonts and icons. Downloads use the existing export dialog and the working path string. Modified upstream files include change notices. The upstream license and attribution are retained.

## Checks

- Built with `npm run build -- --configuration development --source-map=false`. The final build succeeded without compiler warnings.
- Ran `npm test -- --watch=false`. All 55 tests in 19 files passed. The jsdom run logged local SVG icon fetch errors. The served Chrome tests loaded these assets and recorded no console or page errors.
- Used fresh Chrome 152.0.7977.82 contexts on a loopback HTTP root. The visible canvas measured 1078 × 842 at 1440 × 900, 390 × 357 at 390 × 640 and 320 × 250 at 320 × 480. I reviewed screenshots and corrected the bounding-box math after the first trial clipped the path.
- At each size, loaded the provided notch using Path, saved Original, changed the quadratic control coordinate from 25.25 to 49.625 using Commands and saved the deeper cut. Tested blank and colliding names, error correction, keyboard activation, comparison on and off, switching reference, restoring each version, undo, redo, editing again, reload, cancel and confirm removal, invalid path handling, and ordinary Save and Open.
- Checked the working and reference screen transforms during zoom at all sizes and after desktop pan. Checked a working coordinate of 38.2187654321 across reload. Collapsed and reopened the editor tools, dragged a restored control point by mouse or touch and restored the saved coordinate again.
- Downloaded both outlines with comparison active. Original.svg contained one path with the original data and no comparison or guides. Deeper.svg held the deeper path. Browser instances, contexts and servers were closed. Temporary screenshots, the dependency link and the Angular build cache were removed.

## Scope

Versions and the chosen reference persist in the same browser profile and origin. Only one saved path is overlaid at a time. A version stores path geometry. Styling remains configurable in Export. Mobile testing used Chrome touch emulation. Working time includes inspection, implementation, build, tests and waiting. There were no interruptions.
