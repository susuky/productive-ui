# Kanso466 composition decision

This is an author implementation record. The comparisons use the same imported native note, normal candidate build, viewport, and caret destination.

## Route A: centered page with a stable writing row

Route A retains the paper and ink palette, Chinese title treatment, centered reading measure, and existing desktop formatting row. The note identity takes the available header width. The existing note menu owns properties, tags, body search, history, scheduling, outline, and other document actions. The tab switcher retains its existing New Tab action.

At phone widths, the complete note title remains at the start of the document. Removing the separate body-search header button gives the header title another 46 CSS pixels. The bottom capture destination stays named 記錄; its pending dot and accessible draft state remain.

Frames: `evidence/v08/kanso-finish-466/compositions/a-reading-1440.png` and `a-writing-1440.png`.

## Route B: leading column with formatting on focus

Route B was a CSS prototype on the same rendered source. It moved the document toward the leading edge and showed the desktop formatting row only while the editor contained focus. Reading and writing frames were captured with the same caret target.

Frames: `evidence/v08/kanso-finish-466/compositions/b-reading-1440.png` and `b-writing-1440.png`. The prototype is retained in `composition-b.css`.

## Selected route

Route A keeps the document position stable when a reader begins writing. Route B shifted the body as the formatting row appeared and made the writing entry less apparent while reading. The selected source contains Route A. Route B was injected for comparison and was removed by navigation; it is absent from the normal build.

Both routes were judged from actual renders. No independent score is assigned in this document.
