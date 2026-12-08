# Six product repairs, candidate 319

[Open the before/after gallery](index.html). [Complete source and byte sizes](source-files.json), [exact patch](source-changes.patch), [native benchmark results](benchmarks.json), and [neutral reviewer entry](REVIEWER-START.md).

This candidate follows the independent [315 report](../ordinary-cold-315/REPORT.md). Its original scores and first impressions remain sealed. This implementation report records measured behavior and does not assign a replacement score.

## Visible changes

| Product and state | Before | After |
| --- | --- | --- |
| Stillwork, first conversation at 320 × 568 | Heading competed with Save; the message field fell below the first view | Compact Save retains its complete accessible name; Name and Email share their existing row; the message starts at y390 and ends at y548 |
| Borrowed, 200% root/text/spacing draft at 320 | Restored-draft status broke into a vertical word column; footer occupied about 359 px | Status spans the available width; two actions share one row; footer is 187.8 px and keyboard focus remains visible |
| Borrowed, enlarged transfer menu | Menu began left of the viewport | Anchored to the full heading; x16–289, with its own scrolling and actual native export |
| Morrow, enlarged working view | 305 px usable document width expanded to 316 px; Compare text crossed the boundary | Document scroll width equals client width at 305 px, with no painted glyph overflow |
| Morrow, enlarged transfer menu | Header and menu competed for the narrow width | Menu x12–293; complete export/import text remains reachable by its actual internal scroll |
| MANRI, first 320 view and enlarged transfer | Last caption character wrapped alone; transfer menu started at x−149.6 | Balanced caption; transfer x32–273, complete actions operated |
| Bookshop, first 320 view | Price and reservation footer began below the viewport, around y570 | Cover and identity share the opening composition; price/reservation footer y314–369 |
| Bookshop, first reservation dialog | 100vw included the scrollbar gutter; dialog began at x−15 | Dialog uses its actual available width, x0–305; complete first reservation saved |

The first captures and intermediate animation frames remain in the evidence. Finished-state screenshots wait for the existing finite entrance animation and two paint frames without changing text, viewport or motion.

## Real text, default HTML and installed updates

Stillwork's actual whole-text insertion originally exported 899 characters for an 891-character input by adding eight line feeds. The existing input handler now preserves the full plain-text insertion, with its established Markdown serializer unchanged. Whole-text insertion, trusted system-clipboard paste, a normal Enter and additional typing, Undo/Redo, Save, reload and completed native downloads have direct complete-string comparisons in [the input record](../../../../evidence/v08/interface-refinement-319/stillwork-native-plain-input-corrected.json). [The first failure](../../../../evidence/v08/interface-refinement-319/stillwork-plain-input-first-failure.json) remains.

Borrowed's initial HTTP document now contains its actual default catalog: eight tool entries and 656 visible characters with JavaScript disabled. The normal application still restores the complete imported user workspace. [Default-rendered HTML and actual first-use observations](../../../../evidence/v08/interface-refinement-319/native-first-use-and-initial-html.json).

The installed-update exercise begins from the exact published 14e0c868 source with ten-minute HTTP asset caching and complete original native inputs. Borrowed and Frame initially received old script/style bodies in a new service-worker cache. The existing precache requests now reload the intended assets. All six final applications load response bodies directly equal to their intended source.

## Whole-browser cold continuation

All original Chrome and owned servers were closed, their processes absent and ports refused connections. The same profile was reopened with offline enabled before its first navigation. Every application loaded from its service worker, every unique no-store request with cache disabled and service-worker bypass failed, and every final loaded script/style body matched the candidate.

All six complete native exports equal the corresponding pre-close exports, excluding the root exportedAt field only. Raw navigator.onLine changed from false before first navigation to true after cached loading; those observed values remain unchanged. [Complete cold observations](../../../../evidence/v08/interface-refinement-319/whole-cold-final.json), [native inputs](reviewer-inputs/), [original input comparison](../../../../evidence/v08/interface-refinement-319/candidate-original-direct-comparison.json).

The preceding independent 315 run includes two genuinely empty restorations and new complete business for these six products. This candidate records the targeted fixes and a fresh complete cold continuation. A subsequent independent review receives its own neutral candidate entry and forms its own verdict.

## Cleanup

[Process and port receipt](../../../../evidence/v08/interface-refinement-319/final-process-cleanup.json): every owned Chrome/server is closed; controller exit 0 with output drained; ports26340–26359 closed. Disposable browser profiles were removed. Native downloads, actual response bodies, scripts, complete frozen before/after source and original observations are retained.
