# Night rail · candidate 2

Entry `candidate/index.html` with `app.js`, `style.css`, `night.svg` and the supplied `timetable.json`. Serve the candidate folder over HTTP. The planner remembers each choice under `lantern-rail-v1-trip`. The timetable retains `lantern-rail-v1`. Selecting a valid pair saves it immediately.

From the two studies in `studies.png`, I chose the departure board for legible dates and platforms. The original grid took 604 px inside a 288 px phone area. The revised board fits at 320 px. The saved ticket puts the two platform pairs around the change time.

Chrome 152.0.7977.82 at 1440×900, 390×640 and 320×480. Mouse, keyboard and touch covered all ten valid pairs at each size. Native JSON downloads matched source objects and minutes. M43 excludes S06 at 11 min and includes S08 at 12. Tested M47 recovery, replacement, invalidation, reload, both filters, favorite removal and restoration, whole timetable export while filtered and both storage write retries. No axe violations or rendered audit findings in four main views after fixes. At 200% text the filter initially widened the 320 px page to 362 px. Both enlargement modes now fit.

Original files in `original/`, first failures in `baseline/` and `first-check.txt`, updated results in `final-check.txt`. Scripts `check.cjs`, `retry.cjs` and `final.cjs` close Chrome and the loopback server. Verified the M43–S08 ticket reopens entirely in view at all sizes. The 320 px ticket spans y=47–418 and its download fits below. See `verify-open-320.jpg`, `verify-pick-1440.jpg` and `reopen.txt`. All requested product changes complete.

UTC 2026-12-12T10:31:21.881Z to 2026-12-12T10:40:58.542Z · 576.661 s elapsed · 0 s over target. No host generation metrics exposed. Coordinator staged task, guide and metadata before timing. No implementation help or second reviewer. No pauses. One oversized write was rejected as INVALID_ARGUMENT before execution. Split into per-file writes within timed work.
