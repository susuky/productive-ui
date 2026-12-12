# Compare path alternatives in SvgPathEditor

I design die-cut labels in this editor. I want to keep the original outline, try a deeper notch and see both shapes together at the same scale while I work. Give me a way to name each version, switch the comparison on or off and bring either version back into the real editor. Let me keep working on the restored path without silently changing my saved alternatives. Avoid accidental overwrites when names coincide. I should be able to reopen my choices tomorrow and send a clean SVG of the chosen path to the printer.

Use the supplied SvgPathEditor in `upstream/`. Preserve its existing canvas, command editing, path field, accurate decimal geometry, pan and zoom, undo and redo, Save and Open, and SVG export. Keep the compared shapes aligned while zooming. Exclude guides and comparison references from the downloaded SVG. Ordinary edits and a reload must leave my saved alternatives available. The local `notch.svg` is a sample outline. You can paste its path data into the existing Path field.

Make the new workflow usable by touch and keyboard with meaningful control names and visible focus. Keep a useful canvas at 1440 × 900, 390 × 640 and 320 × 480. Choose how the feature fits this editor.

## Working copy

Edit the actual Angular app in `upstream/`. The dependencies and local fonts are supplied. Avoid additional packages and external services. In that folder run `npm run build -- --configuration development --source-map=false` and serve `dist/svg-path-editor/browser/` as the HTTP root. Keep the working source and the built browser output. Keep the original license, notices and attribution and mark changes to upstream files.

The source is Yann Armelin's [SvgPathEditor](https://github.com/Yqnn/svg-path-editor/tree/4db97162c13937802868ee6edd0825ab4ea98c7a) from 14 November 2026, under the Apache License 2.0. See [SOURCE.md](SOURCE.md) for the local preparation.
