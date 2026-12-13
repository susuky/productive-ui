# Meter log walkthrough

The original history made each comparison a manual subtraction. On the sample House meter, May 6 ends a two-day span of 18.000 kWh and May 7 ends a one-day span of 41.000 kWh. The two decisions are to leave the former alone and check the latter. See original.png and orig-phone.png.

I compared an aligned row graph with a separate vertical graph using the same House readings (desks.png and phones.png). The row graph keeps each peak, note, time and edit control together on a short phone. The chart examples in Home Assistant's energy dashboard documentation suggested the comparison of vertical and horizontal bars. The final graph compares interval rates using the exact elapsed wall-clock minutes. The May 6 rate of 9.000 equals the meter median and the 41.000 row is flagged.

Editing May 7 to 8487.425 gives 9.005 and 40.895 on the two sides, shifting the high rate to the next reading. The rendered draft and committed views are in final-1152-draft.png and final-1152-done.png. The phone comparison is phone-final.png. The saved and re-opened book kept its stable IDs and an untouched neighboring total of 8528.320.

# Corrections during development

- The initial phone flag took space from one bar. I moved flags beside the usage and aligned the numeric labels. A later long-content sweep detected a 1.2 px difference for <0.001 at 864 px. The revised value width passed all 19 widths. See v1-mobile.png, finish1.txt and finish2.txt.
- The original enlarged native date field clipped the time on the short phone. A wrapping fields container showed the entire timestamp. The duplicate time error also appeared twice during submission. Only one copy now appears. See a1mobile.png and zoom.png.
- The first two journey attempts assumed a cold tab position immediately after a download and omitted the word “in” in an expected duration. I ran keyboard navigation from a fresh page and matched the displayed label. Check1 and check2 retain those failed assertions. The full journeys passed in check3.txt and check4.txt.
- The final audit has 29 rendered checks and 17 axe results, including files open, editor, draft, rejection and completion. Axe marked contrast incomplete behind the mobile file popover and under the sticky header when scrolled. The visible color pairs are 10.31:1 on Add reading, 6.15:1 for the median and 9.56:1 for status. The edited row and Undo stay visible after the short-phone save.
- All browser work used isolated Chromium sessions. The test host was temporary and used a nested HTTP directory. Each run closed its browser and listener.
