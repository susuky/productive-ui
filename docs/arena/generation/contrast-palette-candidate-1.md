# Kestrel · Contrast Ratio

First submission frozen in candidate/upstream/index.html. Serve candidate/upstream as the HTTP root. The matrix opens local calculator trials. Row and column editors preview three combinations, commit to localStorage, and support undo. The header downloads all saved results from either view.

Chrome 152.0.7977.82 headless, mouse, keyboard and touch, 1440×900, 390×640 and 320×480. Inspected renders. Opened every pair at each size. Verified Swap, picker input events, precision, numeric arrows, alpha, URL reload, invalid edits, persistence, unchanged saves, undo, write failure and retry. Parsed native downloads against independent luminance math for all nine results. Muted #454545 raised passes from six to nine. #3E7DA3 on white failed at 4.499542084830881. Rendered audit clean at default and both 200% settings. Axe clean on matrix, editor and Body on Page. Native OS picker UI untested.

Original hover results intercepted Swap. Moved results into flow. Fixed enlarged toolbar and dialog overflow and accessible names during checks. A fresh-tab test initially read a stale Playwright URL. Reading location.href passed. One supplementary undo tap timed out with the second tab open.
Evidence includes host.jpg, studies.jpg, palette320.jpg, calc390.jpg, edit1440.jpg, audit.cjs, flow.cjs, extra.cjs and reopened320.json. Temporary local servers and browsers closed.

Coordinator staged files only. No implementation assistance or interruptions. Timing uses remote UTC wall time including inspection, implementation, tools, checks and report. Host generation metrics unavailable.

All six headers changed exactly the three expected cells and undid successfully after closing the second tab. Elapsed 583.693 s. Overrun 0 s.
