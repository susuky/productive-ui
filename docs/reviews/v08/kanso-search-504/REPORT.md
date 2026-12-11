# Kanso 504 — readable search and a wider note list

Frozen on 10 December 2026. Baseline: Kanso 497. Complete source: 573 files; three changed owners and 570 unchanged files.

## What changed on screen

Phone search now gives the note title a clear 16px hierarchy and the matched excerpt a readable 14px size with 21.7px line height. The excerpt uses the normal text color and a maximum of three visual lines. Full titles, full excerpt text in the DOM, matching highlights, result order, notebook/date metadata and the native open action are retained.

The result area can use more of the phone height. With the unchanged query **雨天**, the final 390px view shows all five complete results. The 320px view shows three complete results, with the remaining results available by normal scrolling. Every result retains a visible excerpt match within its three-line preview.

At desktop width, the adjustable note-list default changes from 278px to 352px. More of the distinguishing title fits beside the original document: single-line titles increase from 12 to 27 across the original 38-note list. The reading text remains 672px wide. Existing saved width preferences and the native resizer remain in use; its reset value follows the new default. The prior virtual row sizing is unchanged.

## Same-input measurements

All comparisons use the original complete 38-note native workspace. Search uses the exact query 雨天. Viewports are 1440×900, 390×844 and 320×568.

| Measurement | Frozen 497 | Final 504 |
|---|---:|---:|
| Phone search title | 13px / 17.55px line height | 16px / 23.2px |
| Phone search excerpt | 12px / 16.8px line height | 14px / 21.7px |
| 390px search modal height | 648.47px | 724.55px |
| 390px results-region height | 581.47px | 657.55px |
| Complete first-screen results at 390px | 5 of 5 | 5 of 5 |
| 320px search modal height | 523px | 543px |
| Complete first-screen results at 320px | 3 of 5 | 3 of 5 |
| Desktop note-list width | 278px | 352px |
| Desktop title-column width | 198px | 272px |
| Single-line complete titles, all 38 notes | 12 | 27 |
| Complete titles within the title box | 34 | 35 |
| Desktop reading text width | 672px | 672px |
| Notes reached by native wheel traversal | 38 | 38 |
| Metadata collisions within the measured rows | 0 | 0 |

At 390px, the final modal ends at y736.55, leaving 107.45px below it. At 320px it ends at y555, leaving 13px. Desktop search retains its original 13px title, 12px excerpt, 554px modal and four complete first-screen results. The changes to search typography and excerpt clamping apply to phone widths.

The [benchmark](BENCHMARK.json) records complete measurements, including the first author iteration. It also distinguishes the 8px title-to-metadata gap from the 10.20px minimum metadata-to-row-bottom clearance. Both remain unchanged.

## The first iteration is retained

The first 504 iteration increased type and height while displaying the full excerpt. At 390px its 819px modal showed four complete results; at 320px it showed two. Direct image inspection found that a long excerpt still demanded too much reading during selection. The final three-line visual preview restores five and three complete results respectively while retaining the larger type.

The first images remain under `evidence/v08/kanso-search-504/frames/after-search-*.png`; the final images are under `frames-final/search-*.png`. [First failures and observations](FIRST-FAILURES.md) retain the original measurements and the driver corrections.

## Actual use and original content

At all three widths, ordinary search accepted the same query. ArrowDown changed the selected result and Enter opened it. A pointer opened the last result after scrolling it into view. Browser Back returned to the original document after both actions; Escape closed search. The complete original document remained exactly 1,594 characters each time. Full result titles, excerpt strings, metadata, highlights and order compared equal before and after.

The original desktop list was traversed to the bottom with ordinary wheel input. All 38 note identities, full titles and their order remained equal. There was no positive horizontal overflow.

A final native export was saved through the operating system file picker and compared with the input using the existing complete-native comparator. All 38 original notes retained every field; all 148 version records and their payload bytes, 26 media payloads and the original capture draft were preserved. The expected differences were 25 attachment installation paths, source origins and export time. The public [preservation receipt](../../../../evidence/v08/kanso-search-504/16-complete-native-preservation.json) contains counts and verdicts; raw archives and complete values remain private.

The four [primary frames](../../../../evidence/v08/kanso-search-504/PRIMARY-FRAMES.json) use that original workspace, with no note edits or added notes. Writing frames show the original 1,594-character document at 1440px and 390px; overview frames show the original collection at the same widths.

## Source, build and review association

The normal TypeScript/Vite build exited 0. The public helper recreated all 573 complete source files with exact byte equality. [SOURCE-MAP.json](SOURCE-MAP.json) names the three owners; [SOURCE-REPLAY.json](../../../../evidence/v08/kanso-search-504/SOURCE-REPLAY.json) records the executed reconstruction. [REPRODUCE.md](REPRODUCE.md) gives the source and native workflow entry.

Independent review 502 assessed **Kanso 497**: first impression 8.8, willingness to try 8.8, daily use 8.5, and world-class dimension 8.4 / No. Its [original report](../final-daily-cold-502/REPORT.md) remains attached to 497. This author package assigns no new independent product score to 504.

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) is the exact publication scope. [CLOSURE.md](CLOSURE.md) records the drained controller and closed owned resources.
