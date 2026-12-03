# Markword: find a document and keep writing

[Open the matched comparison](index.html?case=markword&view=phone&mode=compare)

## The existing product

Markword already had a warm paper palette, a serif writing surface, a rich editor, and useful import/export tools. The chosen task was document discovery: find a note, narrow the collection, create a new document if needed, and continue writing.

## What changed

The document sidebar is 292 px wide on desktop, while the outline retains its original width. Titles are 14 px, up from 13 px, and can use two lines. Folder and tag metadata share one line at 12 px.

Folder and tag filters open from the control beside search. Active filter information remains visible. The phone library includes a new-document action. The secondary Paste HTML entry remains available through the existing More Tools menu, freeing the phone title row.

| Matched viewport | Complete entries before | After | Library top before → after |
|---|---:|---:|---:|
| 1440 × 1000 | 8 | 8 | 205 → 151 px |
| 1280 × 720 | 5 | 7 | 205 → 151 px |
| 390 × 844 | 5 | 7 | 283 → 221 px |
| 320 × 568 | 3 | 4 | 233 → 171 px |

The fixture contains eight documents. The desktop result gives long names more room even when all eight entries already fit. Folder and tag filtering now requires opening the shared filter control.

## The review loop

1. Natural-size comparison guided the wider library, larger document titles, compact metadata, and shared filter control.
2. A new browser regression created a document from an empty filtered list. Reopening the library restored the old saved search and hid the new document.
3. Successful creation now resets the visible filters and their existing saved preferences together.
4. The rendered audit found selected text at 4.37:1 and feedback at 11 px. The selected accent was darkened locally; footer and filter badge text became 12 px.
5. A separate reviewer replayed title/body search, creation, rename, editing, undo, saving, reopening, combined filters, touch, and a real Markdown download.

## Final export pass

Independent review called out the remaining export menu: repeated descriptions pushed useful formats below the initial phone view. Preview now shares the heading, common formats precede ZIP archives, and explanations remain where they distinguish output or a disabled action.

At 320 × 568 the menu content is **647 px**, down from **878 px**; Markdown, Portable HTML, PDF, and Word are visible immediately. At 390 × 844 all formats fit. Actions remain at least 44 px.

Fourteen export browser checks passed, including actual Markdown download/content, layout selection, preview, Escape and focus return, asset ZIP scope, and the existing HTML-to-PDF/Word workers. Both phone audits report zero findings and zero manual paint cases.

This pass also exposed a defect in Productive UI's own measurement functions: Chrome gave hidden contents of a closed native disclosure nonzero rectangles. The audit counted thirteen controls when nine were painted. The audit and meter now exclude closed disclosure content while inspecting its visible summary. A separate real-browser regression covers closed, nested, opened, and reclosed states.

[Export observations](products/markword/export-results.json)

## Matched conditions

Both versions use one isolated API with eight original sample documents. The current note is the same 330-word product-decision document. Screenshots wait for the library to finish loading, the saved indicator, and the word count. They use the same order, viewport, selection, and initial scroll.

Final browser checks found no page errors or horizontal overflow. Six rendered audits cover the default and selected states at 1440, 390, and 320 px, with zero findings and zero manual paint cases.

Twenty-five browser checks were exercised across document-library, portable-workspace, mobile-editing, novice-flow, navigation, and the new library-polish scenarios. After the filtered-creation repair, the thirteen affected library scenarios passed again. TypeScript, lint, production build, and `git diff --check` passed.

- [Matched measurements](products/markword/comparison.json)
- [Rendered audit](products/markword/interface-audit.json)
- [Independent review](products/markword/independent-review.md)
- [Original sample documents](products/markword/fixtures.json)
- [Source patch and regression](products/markword/change.patch)

## Revisions and reproduction

- Before: `0206cdd4d002f82e7a0211cc9783b17cd576b167`
- Library refinement: `cb42611985504f4242b103d173eb85d18f548efe`
- Final export refinement: `d4524bd41c2449e56aaa86a8f4d76d90a04752ce`
- Repository: [susuky/markword](https://github.com/susuky/markword)

With the product dependencies installed, run from `frontend`:

```bash
npm exec -- playwright test tests/document-library-polish.spec.ts tests/document-library.spec.ts tests/portable-workspace.spec.ts tests/export-menu-mobile.spec.ts
npm run lint
npm run build
```

The product's existing Playwright configuration starts isolated test servers and a temporary database. Set its existing test-port environment variables when the defaults are occupied. The application revision identifiers name the reviewed checkouts; the source patch is published with this case.

## Lesson for the skill

A library should make documents recognizable. Give primary names enough width and readable type, combine metadata before shrinking text, and keep active filters understandable. When an action closes a panel, verify that saved preferences match the visible state when it reopens.

## Application

The reviewed static build is applied to the existing application. The page entry and new assets return HTTP 200. A fresh phone browser rendered the live library and its filter action without page errors; the existing server process continued running.
