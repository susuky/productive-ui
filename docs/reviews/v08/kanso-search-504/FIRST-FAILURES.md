# Kanso 504 — retained first observations

## First author iteration

The first measured 504 search used 16px titles, 14px excerpts and the larger result-region allowance, with full excerpts still visible. At 390×844, the modal was 819px tall and four of five results were wholly visible. At 320×568, it was 543px tall and two of five were wholly visible. The corresponding 497 values were five and three complete results.

Direct inspection found an overly long excerpt in this first iteration. The final phone rule caps only the visual excerpt at three lines. Its title/excerpt sizes stay 16/14px; all full DOM strings, highlights and order stay equal. Final complete first-screen counts are five at 390px and three at 320px. Each of the five excerpts still contains a visible 雨天 match.

The first iteration images and [measurements](../../../../evidence/v08/kanso-search-504/06-after-search-metrics.json) are retained. [BENCHMARK.json](BENCHMARK.json) presents baseline, first iteration and final values separately.

## Execution and observation corrections

1. The first baseline launch from the public 497 replay exited 1 because that directory had no installed `node_modules`; the runtime could not resolve Express. All 573 replay files were then compared directly with the existing frozen 497 runtime source. They were equal, and the baseline ran from that complete source with its existing dependencies. [Receipt](../../../../evidence/v08/kanso-search-504/01-baseline-runtime-source.json).
2. The first measurement module read the URL from the view wrapper instead of its runtime object. Navigation was rejected before any page interaction. The same controller used the observed runtime URL.
3. The first list traversal used a nonexistent `.note-list-scroll` selector. The actual owner exposes `#workspace-note-list`. The selector was corrected from source and the complete native wheel traversal then reached all 38 notes.
4. The first keyboard-open assertion checked the URL immediately after the palette closed, before the asynchronous note navigation settled. The corrected observation waited for that same navigation. Final keyboard and pointer opening, native scrolling to the last result, Back and Escape passed at all three widths.
5. An orchestration session reset before the freeze module was written. File and process observations confirmed no freeze execution had started. The same owned controller completed the source reconstruction once.

These execution observations remain in private task records. They did not change original note data or reviewer scores. The original failed runtime exit remains in the [closure receipt](../../../../evidence/v08/kanso-search-504/CLOSURE.json).
