# Aftertaste / 回甘

A complete coffee tasting journal built from the ordinary-language request in `TASK.md` and the frozen Productive UI input.

## Open the app

[Open Aftertaste](http://127.0.0.1:5840/studies/current-input/new-product/app/)

The existing docs service on port 5840 serves the app. No build or installation is needed.

## A useful cup, remembered

- Write the bean, origin, roaster, roast, process, brewing method, taste and preference.
- Keep the recipe with the note: coffee dose, water or espresso output, temperature, time, grind and preparation steps.
- Search across beans, roasters, flavors and observations. Filter by method or “worth brewing again”; sort by date or preference.
- Repeat a cup with its bean and recipe already filled. Taste, rating and preference start fresh.
- Edit, archive, undo, restore, export and import actual records.
- Resume a draft after closing and reloading. Saved notes work after an offline reload once the app has loaded online.

Six original example notes make the first visit useful. They are labeled as examples and can be removed from the data menu. Editing an example makes it a personal note. Notes and drafts are stored in this browser; the data menu exports a JSON collection.

## Implementation

Static HTML, CSS, JavaScript and a scoped service worker. Native browser controls provide the form and dialog. No production dependency or external asset request.

- `app/index.html` — semantic shell, menu and form.
- `app/styles.css` — shared visual roles and responsive single-pane flow.
- `app/app.js` — original fixtures, records, draft state, routes and actual actions.
- `app/sw.js` — offline asset availability.
- `app/mark.svg` — original cup mark.

## Actual verification

The final replay passed all 18 journey groups with zero browser page errors. The additional replay passed 320 × 568, short desktop, and complete draft-write failure/retry checks. Rendered audit findings were empty in the final default, detail, editor, failed-save, enlarged-text and narrow states.

The browser replay covers creation, custom flavor, preference, recipe, reload, editing, flavor search, filters, empty results, repetition, archive/undo/restore, export/import, sample removal, draft resumption, offline reload/save, phone Back/Forward, resize, short-height failure feedback, keyboard containment, Chinese composition-state Enter, long CJK titles and 200% text.

Run from the repository root:

```sh
node docs/studies/current-input/new-product/evidence/journeys.mjs
node docs/studies/current-input/new-product/evidence/additional-checks.mjs
node --check docs/studies/current-input/new-product/app/app.js
node --check docs/studies/current-input/new-product/app/sw.js
python3 scripts/check.py
```

The main replay uses isolated browser contexts and saves its actual export fixture under this study. Composition input was tested with browser composition events and real keyboard Enter; native OS candidate selection was not automated.

## Evidence

- [Final desktop](evidence/desktop-final.png)
- [Phone collection](evidence/mobile-final-list.png)
- [Phone note](evidence/mobile-final-detail.png)
- [Phone editor](evidence/mobile-final-editor.png)
- [Failed save at short height](evidence/mobile-save-failure.png)
- [Rendered alternative compositions](evidence/composition-thumbnails.png)
- [Entry reference comparison](evidence/reference-entry-comparison.png)
- [Active reference comparison](evidence/reference-active-comparison.png)
- [Journey results](evidence/journeys.json)
- [Additional checks](evidence/additional-checks.json)
- [Actual commands](evidence/command-checks.json)
- [Run provenance](evidence/run.json)

[Design decisions](DESIGN.md) and [asset sources](ASSETS.md) accompany the implementation. The original task, registration and frozen skill input are unchanged.
