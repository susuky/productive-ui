# E141 implementation record

The selected successors implement S1, B1, B2 and P1 from the frozen ordinary-cold-136 review. Root selected Stillwork A and Bookshop A after inspecting the rendered alternatives. This record assigns no new scores.

## Source boundary

| Product | Original, preserved | Successor | Frontend files |
| --- | --- | --- | --- |
| Stillwork | `docs/studies/stillwork/refinement-47/demo/` | `docs/studies/stillwork/refinement-48/demo/` | `demo.js`, `evolution.css`, `index.html`, `sw.js` |
| Bookshop | `docs/studies/plain-brief-bookshop/refinement-10/` | `docs/studies/plain-brief-bookshop/refinement-11/` | `app.js`, `evolution.css`, `index.html`, `owner-config.js`, `sw.js` |
| Photography | `docs/studies/plain-brief-photography/refinement-13/` | `docs/studies/plain-brief-photography/refinement-14/` | `app.js`, `credits.html`, `evolution.css`, `index.html`, `offline.js`, `owner-config.js`, `sw.js` |

The source pack contains exactly 16 preimages and 16 postimages. Ten files differ in content and six are unchanged frontend dependencies. All 16 source originals matched their preserved preimages by direct byte comparison at freeze. Existing shared assets, fonts and dependencies are referenced in place. Canonical applications and the frozen review were not edited.

The authoritative mapping is `evidence/v08/ordinary-evolution-141/manifest.json`. Each entry records `path`, `sourceBefore`, `sourceAfter`, `preimage`, `postimage`, byte lengths and whether content changed. `source-16.patch` uses successor paths in its headers, with the original contents as the before side. Root can use the preimage and postimage for a canonical three-way merge.

## Selected composition

### S1: a full-height editing surface with a visible outline

Stillwork A lets the editor span both desktop grid rows. The note list occupies the upper left cell, with the existing outline below it, capped at 35dvh. The outline retains its normal scrolling behavior. The mobile editor keeps its existing single-pane behavior.

At 1440 by 960 with native text, the editor panel grows from 628 to 895 px and the document scrolling surface from 575 to 842 px. The 267 px blank strip below the editor disappears. The complete long document remains editable.

Stillwork B used the whole left column for notes and put the outline behind its existing toolbar control. Its initial 34 px control was enlarged to 44 px before the final B capture. Both alternatives were rendered and retained. Root chose A to preserve the visible outline while filling the available editor height.

Key captures: `ab-still-original-1440.png`, `ab-still-a-settled-1440.png`, `ab-still-b-v2-1440.png`, `baseline-still-1440-960-normal.png`, `candidate-still-1440-960-normal.png`. Their geometry and font records use the corresponding names.

### B1: bounded illustrated covers and one complete title

Bookshop A preserves the original illustrated SVG covers and shelf composition. Catalog and detail covers have a bounded height of 240 px on desktop and 200 px at mobile widths. Decorative cover identity text is hidden in those two contexts because the complete title is already displayed in the content heading. The data and heading text remain complete. Every catalog cover button has an explicit accessible name containing its entire title.

For the original 97-character bilingual title, the desktop cover shrinks from 637.23 to 240 px and the card from 926.81 to 529.58 px. The title itself remains 160 px tall in the desktop card. Price and reservation follow the complete content.

Bookshop B used a two-column desktop row composition with smaller illustrations. At 390 by 480 with true 200% text, its remaining text column became 246 px wide and the title occupied 645.19 px. A retained 354 px for the title, which occupied 376.36 px. Root selected A after inspecting both desktop shelves and the aligned mobile long-title captures. No B desktop/mobile hybrid was applied.

Key captures: `ab-book-a-shelf-1440.png`, `ab-book-b-shelf-1440.png`, `ab-book-a-long-390-480-text200-aligned.png`, `ab-book-b-long-390-480-text200-aligned.png`, and the `baseline-long-book-*` / `candidate-long-book-*` matrices.

### B2: a complete native action in the existing heading row

The native add-book action now sits between the management title and close control in the existing dialog heading. The previous explanatory toolbar row was removed. The action retains the original edit-book event and form. Its text does not wrap. At 390 by 480 and true 200% text, the button is 130.016 by 60 px, replacing the approximately 214 px vertical stack in the baseline.

At 320 px width, the title can wrap between the complete groups “管理” and “書目”. The first candidate still wrapped as “管理書 / 目”; that attempt and its screenshot are retained. The final heading uses inline semantic groups and a permitted break between them. Tab and Shift+Tab produce the visible focus indicator; Enter opens the native form. A full bilingual book was created through that form, edited in the middle with Undo and Redo, saved and reloaded.

Key captures: `baseline-manager-390-480-text200.png`, `book-new-heading-first-390-480-text200.png`, `candidate-manager-390-480-text200.png`, `candidate-manager-320-568-text200.png`, `candidate-manager-real-keyboard-focus-after-reload-text200.png`.

### P1: complete footer destinations and service names

The destination group wraps between complete labels. All three entrances remain: “素材來源 ↗”, “工作室設定”, and “我的詢問草稿 ↗”. At 320 by 568 with true 200% text, the first two share a line and the third moves intact to the next line.

The final source pack also includes the last semantic refinement: the existing service names “台南”, “人像”, “家庭” and “個人品牌” are individual inline `.footer-service` groups in photography `index.html`. The stylesheet uses `font:inherit; color:inherit; white-space:nowrap` for those groups. The original text is unchanged. This prevents the remaining “個人 / 品牌” break. No new row, label or description was added.

The first clean candidate matrix is preserved. The entire `final-photo-*` matrix was captured again from a fresh persistent browser profile using the final source, after the semantic grouping was written. In particular, `final-photo-320-568-text200.png` includes the last correction. Native footer keyboard navigation and the settings dialog were exercised.

## Validation method

The four requested viewports are 1440 by 960, 390 by 844, 320 by 568 and 390 by 480. Each affected flow was captured at native text and true 200% text. The root remains 16 px and zoom 1. The harness restores the clean computed baseline before each run, doubles every measured computed font size and finite pixel line-height, and preserves normal/auto line-height. It repeats the calculation for newly mounted menus, forms and controls, and after Save and Reload. All measured font/finite-line-height ratios in the completed matrices match the requested factor.

All browser data came from native imports or visible native controls. Complete original fixtures, every native download, full raw JSON differences, full text differences, actual decoded EML parts and failed attempts are retained in the evidence directory. There are no field-exclusion lists or normalized comparisons.

Nine JavaScript files passed `node --check`. `python3 scripts/check.py` exited 0: maintained structure and local links passed, with 453 retained broken links in historical frozen submissions/captured responses. None of its output matched the three E141 successor scopes or the E141 review scope. Full stdout, stderr and the scope check are retained.

The source pack is frozen. Cold-browser results, cleanup, the evidence index and the final operation handoff are recorded separately.
