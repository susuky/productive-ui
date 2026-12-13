# Meter log review

The main workflow is checking and correcting a reading at the property on a 390 px phone. The same log works on a desktop with a keyboard.
Keep the newest entries at the top. Adding a reading stays next to the selected meter, with Edit on its row. On narrow screens, downloads and file replacement share Files.
The existing system typeface, white background and blue primary action remain. The slightly heavier blue numbers are the consumption differences. Long gaps use daily rates so elapsed time alone does not cause an alert.
The aligned bars use one scale per meter, with a tick for the median of positive daily rates when available. Amber High and Low labels and red Drop labels also identify exceptions in text.
The filtered list lets the user open either endpoint, with timestamps and totals visible together. The preview responds to time, total and meter changes. Save returns focus to the edited row, with a short highlight for users who allow motion.
The first load has no animation. A blank meter, a first reading, equal totals, falling totals, duplicate times, invalid files, successful changes and Undo were exercised in Chromium.

## Evidence

The original desktop and phone screens are under before/. The initial screenshot command hit Chromium's socket path limit. A shorter path to the same output directory resolved that. The first/ and states/ screenshots exposed the help dialog opening at the bottom on short phones and excessive label weight. The help control now starts at the top, and the labels are lighter. The studio's two-day rate was rounding 0.6335 down. Daily rates now round from Wh/day.

The retained first Playwright run in run1.txt shows an incorrect test assumption about focus after setting a select value. In the next run the keyboard test tabbed from the top of the page through the file actions and meter. run2.txt records that pass. run3.txt records the final expanded checks, including editing the timestamp across another reading, CRLF notes and rates exactly on the alert boundaries. check.cjs served only local assets from a nested HTTP path. Each test used a new browser context and closed it afterwards.

Final screenshot checks are in verified/report.json. The 16 screenshots cover the log, alert editor, help dialog and second meter at widths 1440, 768, 390 and 320. The review, flags and saved-log images show the filtered and imported states. The short-view screenshots show the editor with a focused textarea and a simulated 350 px viewport height. Touch and reduced height were emulated in Chromium. This was a self-review under the independent-work instruction.
