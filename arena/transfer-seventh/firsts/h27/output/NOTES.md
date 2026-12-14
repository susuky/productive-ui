# miniPaint proof review

Pin before stores the same native all-visible-layers composite that miniPaint exports to PNG. Compare opens an isolated review dialog over the editor. Drag across the artwork, use arrows for single pixels or Shift + arrow for ten pixels. Home and End reach the edges. The full views keep the split for export. Editor or Escape returns to the existing canvas. Replace before asks before discarding the pin.

Export split PNG and the preview share a draw routine. The split is rounded to an integer artwork column. Both source regions are disjoint, and the divider is separate HTML. If the canvas dimensions have changed, Split maps the pinned artwork onto the current bounds. Before uses its own original dimensions.

Save project + proof downloads an editable miniPaint JSON with an additional top-level proof property containing a PNG and normalized split. Open it in a new browser via File → Open → Open File. File → Save As produces standard miniPaint JSON. File → Export still uses miniPaint's full PNG workflow. No browser storage is used for proof state.

## Reproducing the checks

Run node output/check.cjs and node output/local-png.cjs from the work directory. The local test host serves the modified editor below /site/ and the original supplied editor below /input/product/ on one temporary 127.0.0.1 port. Other requests are blocked. The browser and server are closed in finally. Phone checks use Chromium mobile touch input, taps and CDP touch drags, with file chooser selection and download capture. Browser locale is en-US and display scale is 1. The viewport lines record inner width, inner height, device pixel ratio and maxTouchPoints.

baseline.cjs and baseline.log cover native File → Open, the brush and File → Export before implementation. first.cjs is the initial smoke path. first.log records a 324 px wide preview in the 320 px phone. The first screenshot inspection also showed the divider under the default z-index of canvas, the layer name wrapping below its controls, overlapping native notifications, and the mobile menu partially covered. The layout, stacking and file hint were corrected. second.log and replacement screenshots show the repeat check.

The first broader pass (check-1.log) timed out waiting for a desktop file chooser during concurrent runs and incorrectly required undo/redo to restore identical brush status. debug.log shows original miniPaint itself changes that field from null to draft on redo with identical pixels. Tests now run sequentially with the picker listener registered before navigating and compare redo with that observed native result. Review itself must preserve all serialized layer fields, history entries, index, zoom, tool and active layer exactly.

The second pass (check-2.log) showed the desktop tab sequence entering the native hidden text tool buffer. keys.log identifies the unintended change to brush height and two focus exceptions. The hidden input is now programmatically focusable by its native tool and skipped during Tab. check-3.log covers the corrected desktop path. The final full run is in final.log. local-png.log covers a pin after a native paint edit, undo with a pending redo, export, redo and more editing, including another portrait PNG.

Client PNGs, native full PNGs, plain JSONs and portable files are real browser downloads saved here. Pixel comparisons decode images and compare the RGBA values of every column to the appropriate native output. The 240 × 160 harbor test uses a split at x = 88 in the layered workflow. The PNG input checks use x = 185 on harbor and x = 115 on the 149 × 221 portrait.
