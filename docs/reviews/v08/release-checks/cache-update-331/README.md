# Deliver the complete runtime to existing installations

## Result

All six existing installations received the corrected runtime, then reopened from their installed service workers after the entire Chrome process and HTTP server were closed. Loaded JavaScript and CSS matched the complete candidate. Actual bypass-service-worker, no-store network requests failed. Native work before the upgrade and after the cold restart has zero business-value differences for all six products; only the root export timestamp is excluded.

The first unchanged-worker failure is retained. Morrow continued serving its old `app.js` after the repaired files reached the server because the installed worker had not changed. Updating the existing cache release names made the corrected source reach every installation.

Stillwork's existing quality suite improved from **13/14 to 14/14**. Five secondary text colors were darkened. The color-only pass retained two 11.2px small-text observations; the final pass raises those actual status and shortcut labels to 12px and reports **zero findings on the observed application states**. The audit rules and assertions are unchanged.

## Exact source and native evidence

- [Publication selection defect and source repair](../integration-318/publication-source-repair.md)
- [Complete originally published runtime](runtime/before/docs/) — 71 files from `ac4e52d73f051739660d4f0d8d40d1c0583f7c00`.
- [Complete final runtime](runtime/after/docs/) — 71 files; the tested 319 source plus the seven focused readability/cache files in `source-after/`.
- [Unchanged-worker first result](../../../../../evidence/v08/release-checks/cache-update-331/unchanged-worker-first-result.json)
- [All six actual source updates](../../../../../evidence/v08/release-checks/cache-update-331/cache-first-upgrade.json)
- [Final whole-browser/server cold restart](../../../../../evidence/v08/release-checks/cache-update-331/whole-cold-final.json)
- [Complete original and final native comparisons](../../../../../evidence/v08/release-checks/cache-update-331/complete-before-after-comparison.json)
- [Three readability observations](../../../../../evidence/v08/release-checks/cache-update-331/contrast-comparison.json)
- [Final unchanged quality suite](../../../../../evidence/v08/release-checks/cache-update-331/quality-final/quality-checks.json)
- [Owned process and port cleanup](../../../../../evidence/v08/release-checks/cache-update-331/cleanup.json)

The original complete inputs are preserved in `docs/reviews/v08/ordinary-refinement-309/reviewer-inputs`. All their original values survive. Bookshop's first import adds a `data.bookDrafts` entry containing the selected book’s editable values; this added field remains in the raw comparison. No existing value changes between the native before-upgrade export and final offline export.

There are 26 original screenshots and 26 native download completions. Each download was read from the actual `Browser.downloadProgress completed.filePath`. Full native values, embedded original media and unfinished work were compared directly. The original source-quality failure, color-only pass, unchanged-worker failure and raw observations remain available.

## Before and after

The matching 1440px captures use the same complete records and draft. The first image is the originally published runtime; the second is the final offline runtime.

![Originally published Stillwork](../../../../../evidence/v08/release-checks/cache-update-331/screens/stillwork-published-before-1440.png)

![Updated Stillwork after whole-browser cold restart](../../../../../evidence/v08/release-checks/cache-update-331/screens/stillwork-whole-cold-final-1440.png)

The `screens/` evidence directory contains the same pair for Borrowed, Morrow, MANRI, Frame and Bookshop, plus the original update observations. These are delivery and readability checks; independent product scores retain the source versions they actually reviewed.

## Replay

The original controller and phase scripts are kept beside this report. `controller.cjs` uses the complete native fixtures and an independent Chrome executable matching Playwright. `cache-before.cjs` starts the owned server and installs the original runtime; `cache-without-worker-update.cjs` records the retained-old-worker behavior; `cache-after-first.cjs` requests the actual installed updates; `final-cold.cjs` closes the whole browser/server, restarts offline before first navigation, and reads the native exports. `finalize-evidence.py` compares the complete downloaded values and summarizes the unchanged quality checks.

The recorded source roots, native downloads, actual network observations and process IDs are retained under the evidence directory. Original owned ports 26520–26524 and both Chrome processes were closed after the replay; the controller exited 0. Formal Training Atlas and Kanso applications were unchanged.

## Public delivery and search notification

At Git revision `7a4ed5f6ee6b8ce4d19feefe96c332c02437532b`, the published site was requested over real HTTP: all **273 requests** matched the built publication, including 26 sitemap routes and the current app sources. [Actual public result](../../../../../evidence/v08/release-checks/cache-update-331/public-http-current.json).

The 13 genuinely changed indexable URLs were submitted through the existing IndexNow workflow. The service returned HTTP **200**, outcome **received**. [Original receipt](../../../../../evidence/v08/release-checks/cache-update-331/indexnow-receipt/indexnow-response.json). Search-position acceptance remains open.

The following case-viewer test repair and complete existing CI follow-through are recorded in [case-links-333](../case-links-333/README.md).
