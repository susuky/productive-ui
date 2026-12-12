# Path alternatives

Modified the supplied Angular editor in candidate/upstream. The build entry is candidate/upstream/dist/svg-path-editor/browser/index.html. The initial editable drawing uses the supplied notch. The desktop inspector keeps versions above commands. On phones the inspector becomes a collapsible dock.

Save version captures the current path string in browser storage, separate from ordinary Save and Open. Duplicate names after whitespace and case normalization are rejected. Compare toggles a pink dashed, noninteractive path inside the live SVG, with the blue working path and the same viewport. Restore reloads a copy through the editor's parser and history. The export dialog consumes only the working path. Numeric command serialization and display use up to 12 fractional digits. The design pass is in design.md.

## Checks

Built with npm run build -- --configuration development --source-map=false. Served the browser output on temporary loopback ports with Playwright Chrome 152. The harness closed each browser and server on exit.

- Passed at 1440 × 900, 390 × 640 and 320 × 480. Created two alternatives, blocked empty and duplicate names, edited a quadratic command, toggled the reference, zoomed, reloaded, restored both, undid and redid, edited a restored copy, tested native Save and Open, recovered from invalid input, cancelled and confirmed deletion, and reopened the remaining choice. Desktop also exercised keyboard capture and comparison, visible button focus and mouse pan.
- Dragged a real Bézier handle with mouse and emulated touch. Compared the six screen transform values of both paths before and after zoom. Checked drag history and restoration at each size.
- Downloaded SVG at each size with comparison on. Each contained one path with the chosen 47.125 control coordinate and no reference or guides. Evidence includes full.log, drag.log, screenshots and the three exported SVGs.
- Fixed a bounding-box calculation and Open button refresh discovered during checks. Repeated the full checks after those changes.

Versions stay in this browser origin. One reference can be visible at a time. Short screens scroll the version list. Mobile checks used Chrome emulation. No physical print or hardware keyboard on a phone was tested. No interruptions.
