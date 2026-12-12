# Lantern Rail · first submission

Entry `.artifacts/third-runs/night-rail-candidate-3/candidate/index.html`. Local files are `candidate/app.js`, `candidate/style.css`, `candidate/night.svg`, and the original `candidate/timetable.json`. Serve `candidate/` over HTTP. All evidence paths below are relative to `.artifacts/third-runs/night-rail-candidate-3/`.

The paired departure boards retain the incoming train while comparing changes. The compact ticket displays both legs at 320 × 480. Draft choices and the explicitly saved pair live in `lantern-rail-v1-trip`. The original `lantern-rail-v1` record holds the timetable and favorites. Trip JSON is available for any valid complete selection.

- Operated the starter in `starter/` using `study.mjs`. Compared `study0.png` and `study1.png`, with the chosen direction in `direction.md`.
- Ran `checks.mjs` in headless Chrome 152.0.7977.82 using Playwright, temporary loopback HTTP and fresh contexts at 1440 × 900, 390 × 640 and 320 × 480. Mouse, touchscreen and keyboard flows passed. Tested filter and favorite changes, save, reload, drafts, restoring a previous pair, a failed write and retry, changing either leg, clearing invalid choices and recovering from M47.
- M41, M43, M45 and M47 offered 5, 3, 2 and 0 options. M43 to S06 missed by one minute, M43 to S08 and M45 to S10 both allowed 12. Parsed all ten valid downloaded trip combinations on desktop and checked the filtered timetable download against the original ten services and changed favorites at every size.
- First findings included small text and checkbox size in `first320initial-audit.json`, plus split enlarged clocks in `zoom1440.png`. Fixed size, alignment and wrapping. See `fixedrows1440.png`, `fixedreopen320.png`, `final.log` and `final320choices.png`. All nine final rendered audits and axe reports had zero findings or violations. Both 200% text modes kept the document within the viewport. Last spacing refinement to inactive train names was checked separately with `spacing.mjs` and `spacing.log` at all three widths and text settings, followed by M43 to S08, save and reload.

No external services, independent reviewer, implementation help or work interruptions. All test servers and browsers closed. Host generation metrics were unavailable.
