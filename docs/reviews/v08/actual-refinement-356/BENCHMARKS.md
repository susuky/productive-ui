# Actual benchmarks

Measurements come from the saved browser run, using the complete initial native input and the real work output. Timing observations include the automated UI waits and are single local observations.

## Active writing geometry

| Condition | Before visible height | Frozen visible height | Before area share | Frozen area share | Frozen page overflow |
|---|---:|---:|---:|---:|---:|
| desktop | 952 px | 930 px | 77.68% | 72.53% | 0 px |
| 390 | 733 px | 725 px | 86.85% | 82.38% | 0 px |
| 320 | 649 px | 641 px | 85.39% | 84.34% | 0 px |
| text200-root | 952 px | 930 px | 77.68% | 72.53% | 0 px |
| text200-fixed | 952 px | 930 px | 77.68% | 72.53% | 0 px |
| native200 | 389 px | 381 px | 77.8% | 74.51% | 0 px |

Geometry uses the complete clipped document workspace and a 5×5 hit test. The raw metrics retain the exact selectors and viewport/devicePixelRatio values.

## Index at first view

| Viewport | Before fully visible / present | Folio fully visible / present |
|---|---:|---:|
| 1440×1000 | 7 / 20 | 10 / 20 |
| 390×844 | 5 / 20 | 3 / 20 |
| 320×760 | 3 / 20 | 2 / 20 |

Desktop uses two columns with one primary paper page. Narrow layouts preserve the complete primary title and a two-line excerpt, followed by the same scrollable index.

## Operated results

| Operation | Observed result | Evidence |
|---|---|---|
| 49-block original version | Before: 3 content pages and 2 Next clicks. Selected: one continuous region and 0 content-page controls. Full original text present. | before-long-history-operated.json / long-history-benchmark.json / history-scroll-settled.json |
| Insert → File | Visible existing writing toolbar; menu reached in 84.66 ms | browser-results.jsonl |
| File upload → ready | 85.08 ms; original filename and ready state; URL details closed | work-file-insertion-result.json |
| Actual Insert | 87.30 ms; attachment links 0 → 1; download bytes equal | work-file-insertion-result.json |
| Undo / Redo | Exact before / after text restored | work-undo-redo.json |
| 320px native version selection | Intended version id selected with keyboard; full date, time and seconds visible | work-version-operations.json |
| Repaired continuous diff | All six conditions: full end reached, no horizontal overflow, Restore reachable; 320px actual restore text exact | repaired-diff-six-condition-read-and-restore-reachability.json |
| First full cold navigation | 1586.51 ms; about:blank offline before navigation; no owned server listeners | offline-first-navigation.json |

## Complete UI readback and real downloads

| Phase | Notes read | Versions read | UI files downloaded | Missing text / versions |
|---|---:|---:|---:|---:|
| cold-full-ui-readback | 21 | 64 | 15 | 0 |
| restore-a-full-ui-readback | 21 | 64 | 15 | 0 |
| restore-b-full-ui-readback | 22 | 67 | 16 | 0 |
| restore-final-full-ui-readback | 22 | 69 | 16 | 0 |

The final unique data is 22 notes, 69 versions and 16 attachments. The rows above are successive complete readbacks of the evolving workspace. Every listed UI download was compared directly with its native attachment member.

Native equality compares all business fields and member bytes. exported_at, sourceOrigins and attachment storage paths are transport fields. No hash, checksum or fingerprint was introduced.
