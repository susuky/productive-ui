# SVG-Edit 7.5.0

This is the complete [SVG-Edit source at e6088422840858c1d6d2c4f2e894a38facd2f570](https://github.com/SVG-Edit/svgedit/tree/e6088422840858c1d6d2c4f2e894a38facd2f570), with its upstream license files, workspaces and build configuration. The supplied drawing is an original, editable SVG.

## Run and rebuild

From `app/`, serve `dist/editor/` as a static directory and visit `/index.html`. The prebuilt editor works immediately. For example, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist/editor` and open [the editor](http://127.0.0.1:8000/index.html). Use a free port for each concurrent session.

The prepared workspaces have local build outputs and share installed third-party packages. Edit your own source in `app/`. Run `npm run build --offline` from there to rebuild all workspaces and the editor. For live source development, run `npm run start` and visit [the source entry](http://localhost:8000/src/editor/index.html). Stop a local server when finished.

A standalone source checkout uses Node 24.15.0 and npm 11.12.1. Run `npm ci --ignore-scripts --no-audit --no-fund` once in a fresh checkout, then `npm run build`. Keep all files under `dist/editor/` together, including the extension files beneath `extensions/node_modules/`.

## Original behavior

Open `samples/harbor.svg` from the SVG-Edit menu using Open. Choose the red sail on the left. The starting editor has a fixed strip with 41 colors and a no-paint option. Click a color to fill a selection. Shift-clicking a color changes its stroke. Shift-clicking a second shape adds it to the selection.

On drawings with implicit fill opacity, the original fixed strip can add two history entries for one multi-object fill change. The first Undo can leave the new colors visible. A second Undo restores both original fills. This was observed in the shipped editor before any changes.

On narrow screens the bottom tools extend horizontally. The original palette starts at x = 463 CSS pixels on both 390 × 640 and 320 × 480. Selecting the red sail changes the drawing workspace from 320 × 505 to 320 × 345 on the larger phone and from 250 × 345 to 250 × 145 on the shorter phone. On the shorter screen the selected sail can move out of sight.

On an HTTP origin using a browser file input and download, Save and Save As can log a null file-handle error after downloading. Both original downloads opened successfully in a fresh editor and rendered in librsvg. Browsers that expose a native file-system picker may show a system dialog instead.
