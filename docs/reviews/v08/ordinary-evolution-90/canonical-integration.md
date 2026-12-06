# Canonical integration — Evolution 90

The source is frozen at Stillwork 42, Margin 5 and Manri 8. The isolated products use the existing root server on port 19544. Review 88, all three baseline directories and all canonical product files were left unchanged.

## Exact source package

[changed-files.json](changed-files.json) lists every baseline, candidate and complete preimage path. There are 14 candidate files: 13 changed files and one identical offline bootstrap. [implementation.patch](implementation.patch) describes the complete changes from the exact 41/4/7 baselines. [Patch validation](../../../../evidence/v08/ordinary-evolution-90/patch-validation.json) records a dry run, actual application inside an owned temporary directory, and exact byte comparisons against all 14 candidates and their frozen baseline preimages.

All 14 original source files are retained under [public full-preimages](../../../../evidence/v08/ordinary-evolution-90/full-preimages/). The original artifact preimage paths in changed-files.json remain unchanged; the public copies preserve those complete bytes. The initial patch attempt is also retained in the owned artifact directory. No repository checkout, media tree or dependency tree was copied.

| Product | Frozen source | Canonical destination owned by root |
|---|---|---|
| Stillwork | `docs/studies/stillwork/refinement-42/demo/` | `docs/demo/` |
| Margin / 頁邊 | `docs/studies/plain-brief-bookshop/refinement-5/` | Root case wrapper links in `docs/studies/plain-brief-bookshop/index.html` |
| Manri / 慢日 | `docs/studies/plain-brief-photography/refinement-8/` | `docs/studies/plain-brief-photography/` |

For Stillwork and Manri, copy the listed text files and apply the destination-specific dependency paths below. For Margin, update the existing root case wrapper's product links. Keep the frozen source directories intact for the independent review.

## Stillwork

Files: `index.html`, `demo.js`, `evolution.css`, `sw.js`.

The frozen HTML loads the original refinement-40 base styles and mark. At `docs/demo/`, replace each `../../refinement-40/demo/` prefix in the HTML and worker precache with `../studies/stillwork/refinement-40/demo/`. The complete dependencies are:

- `demo.css`
- `finish.css?v=35`
- `v08.css?v=35`
- `experience.css?v=75`
- `stillwork-mark.svg`

The worker's font dependency `../../refinement-40/assets/fonts/manrope-latin.woff2` becomes `../studies/stillwork/refinement-40/assets/fonts/manrope-latin.woff2`. Referencing those existing style files preserves their own relative font paths. Keep `demo.js?v=90` and `evolution.css?v=90` local to the canonical directory.

The worker currently uses `stillwork-refinement-42-v1`; assign the canonical worker its own versioned cache name and match the rewritten precache URLs. The native `productive-ui-demo-v1` storage format remains unchanged. Folio is the selected default composition; the separately rendered Rail direction remains selectable with `?layout=rail`.

## Margin / 頁邊

The canonical `docs/studies/plain-brief-bookshop/index.html` is an SEO case wrapper. Preserve that HTML structure and its metadata. Update its iframe, launch and download links from refinement-4 to refinement-5. The new app files stay in `docs/studies/plain-brief-bookshop/refinement-5/`.

The frozen application consists of `index.html`, `app.js`, `evolution.css` and `sw.js`. Its existing `../refinement-3/` paths already resolve correctly from refinement-5 and remain unchanged. They load `catalog.js`, `styles.css`, `refinement.css` and `display.woff2`; the inherited stylesheet also retains its embedded font.

The worker remains scoped to refinement-5 with the cache name `yebian-refinement-5-v1`. The native `yebian-bookshop.v1` data model, full book records, reservation IDs, codes, items and customer fields are unchanged. The root case wrapper links to this verified application.

## Manri / 慢日

Files: `index.html`, `app.js`, `evolution.css`, `sw.js`, `offline.js`, `credits.html`. The `offline.js` source is identical to the baseline and is included so the frozen directory has its complete entry points.

At the rootcase destination, replace `../refinement-6/` with `refinement-6/` and `../refinement-7/` with `refinement-7/`. Apply these changes to the HTML, the JavaScript photo-source paths, the credits page and the worker's `FILES` array.

The reused assets include all eight original photos, the typefaces, favicon, attribution JSON, Tainan source JSON and license/credit files already listed by the worker. Keep `app.js?v=refinement8`, `offline.js` and `evolution.css?v=90` local. Give the canonical worker its own versioned cache name instead of `manri-refinement-8-v1`. The native `manri.inquiry.v1` format and reference-photo IDs remain unchanged.

## Verification after destination path changes

The frozen versions already completed the native workflow, transfer and whole-browser cold-offline checks recorded in [transfer-results.json](../../../../evidence/v08/ordinary-evolution-90/transfer-results.json). Destination path changes affect worker scope and asset URLs. At the canonical URLs, load each product online, perform native imports of the preserved 90 exports, close the whole owned browser, then reopen it with offline enabled before the first navigation. Confirm the complete stored records, linked note/conversation, all photos and credits at the canonical paths.

The exact replay inputs and output files are linked in the [implementation report](README.md). Root owns canonical integration and the new blind review. The builder made no canonical or Git changes.
