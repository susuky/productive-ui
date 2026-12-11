# 土間 — refinement 6

[Open the working pottery register](app/) · [Prior delivered version](../refinement-5/app/) · [Original independent review](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-cold-21/verdict.md)

The course register places enrolment next to the selected course, keeps capacity with its existing date/time context, and brings the roster closer to the title. A warm clay selection, serif heading, compact course ledger and stronger text establish a recognizable pottery-workshop character.

Long course names open in place from their native disclosure. The default two-line title keeps the roster reachable; Enter opens the complete original text and Enter closes it. Existing roster-note disclosures show one line and open the complete note in the same cell. Number cells remain a single horizontal number. The month arrows stay inside the course pane at enlarged text.

## Same data, before and after

Both versions import the actual independent review's downloaded file through the visible import action: seven courses and 25 people. Their downloaded class arrays remain exactly equal. The new candidate then adds a long note, saves the waiting enrolment, reloads offline, and imports the actual resulting download in a fresh browser context. Every prior record and the new record remain present.

The measurement below uses that same authored long course name, a page scrolled to its top, the same browser and viewport. Coordinates are document-space CSS pixels for the roster's top edge.

| Viewport | Text | Prior roster y | New roster y |
|---|---|---:|---:|
| 1440×900 | normal | 363.28 | 328.38 |
| 1440×900 | 2× | 594.09 | 481.42 |
| 1024×768 | normal | 403.33 | 320.69 |
| 1024×768 | 2× | 844.38 | 514.39 |
| 390×844 | normal | 427.38 | 347.97 |
| 390×844 | 2× | 1214.95 | 667.23 |
| 320×568 | normal | 466.52 | 333.22 |
| 320×568 | 2× | 1247.56 | 729.27 |
| 390×420 | normal | 427.38 | 347.97 |
| 390×420 | 2× | 1214.95 | 667.23 |

## Operated evidence

- Twenty matched states: five viewports, normal and doubled text, both versions.
- Every HTML element, including the root, receives exactly twice its measured font size. Every numeric line height is doubled; native normal line heights are recorded as nonnumeric. The matrix retains 2,485 font observations and zero mismatches.
- All ten final states have no document horizontal overflow, keep the month controls inside their pane, and preserve each roster number on one line.
- Actual next/previous-month clicks complete at 1024×768 with doubled text.
- The 320×568 doubled-text title opens and closes with the keyboard; its complete visible text equals the original course name.
- A 75-character existing note opens fully. The new long note survives offline reopening and actual fresh import/download.
- No runtime errors were recorded.

The first candidate's passing operation run is retained under attempt-1. Its long enlarged title placed the roster too far down; the second candidate adds the in-place disclosure and retains the first screenshots, script, logs and source. The original independent review and original benchmark are unchanged. This implementation assigns itself no reviewer score.

[Matched screenshots, raw measurements and scripts](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/plain-brief-pottery-refinement-6) · [Source patch](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/plain-brief-pottery-refinement-6/source.patch)

Run the checked-in verify-refinement.py with Playwright and the project docs server at port 5840 to repeat the visible input, export, offline and fresh import sequence.
