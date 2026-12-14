# Artwork comparison

Open an image or miniPaint JSON in the editor. Choose **Pin before**, edit in miniPaint, then choose **Compare**. Switch between **Before**, **Split** and **After**. Drag the line or lower handle. The arrow keys move one source pixel, Shift plus an arrow moves ten, and Home and End reach the edges. **Edit** or Escape returns to the editor.

**Export split PNG** uses the retained split and original project dimensions. **Save project** in Compare creates a single .comparison.json containing native editable layers and the pinned PNG, position and transparency setting. Use **File → Open → Open File** on another device. **File → Save As** retains miniPaint's ordinary JSON and **File → Export** produces the entire current image with the native options.

## Evidence

- Each width under final contains the actual downloaded files, screenshots from the same journey, observed CSS viewport, input mode, seam coordinates and outcomes in check.json. client-later.png follows a fresh-context reopen and another brush stroke.
- final/pixels.json records independent PIL decoding and every RGBA comparison. Source images pinned.png, after.png and later.png came from the native PNG composite. A separate native File → Export download is native-image.png.
- ordinary.log covers a desktop portable project opened in the supplied untouched miniPaint and on each phone, followed by a longer touch drag on the line.
- keyboard-final.log covers native 120 × 73 artwork, keyboard navigation and output at 150% zoom, malformed comparison recovery and a second tool.
- audit-r3 stores audit findings and both enlarged text modes for the added controls and review. The analysis covers the extension and its editor entry.
- initial-flow.log, first, tested, audit-first, audit-r2 and keys retain development observations. Use final for the complete journey. The earlier first run saved its full-screen After capture under the same name as the native raster, corrected in final by naming screenshots view-after.png.
- layout-top.png and layout-bottom.png explore the same hidden brush change at 320 × 480. The lower controls and handle make more room for visible artwork at the shortest height. native-export-1440.png shows the original host divider.

## Reproduction

Run from the work directory with Node, Playwright Chromium and Python Pillow available. Use a separate output name for a new observation.

    node output/journey.cjs replay
    python3 output/pixels.py replay
    node output/audit.cjs replay-audit
    node output/keyboard-flow.cjs replay-keys
    node output/ordinary.cjs

The test host binds to 127.0.0.1 on a temporary port, blocks requests outside its origin and closes with the browser.
