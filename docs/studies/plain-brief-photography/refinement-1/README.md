# MANRI — a photography studio concept

A complete static website for a fictional independent studio in Tainan. The site serves portrait, family and personal-brand photography clients. Open [index.html](index.html) to use it.

## Use the site

Browse six licensed images, filter by service, open a photograph, compare three plans and choose a direction for an inquiry. “用這個方向詢問” keeps the photograph, chooses its matching service and opens the draft. Fill as much as you know; all authored fields and reference choices are saved locally.

The inquiry includes people, month, scheduling preference, location, intended use, a substantial free-form brief, name and contact preference. The existing draft menu downloads portable JSON and imports it on another device. The complete inquiry can also be copied as readable text. Import has Undo. Failed browser writes preserve the current form and offer a usable download.

The site is a concept brand, with original brand copy and original example pricing. The completed transaction is an inquiry draft. All source photography is credited in each photo detail and on [credits.html](credits.html).

## Run

No build or package installation is needed. Open index.html directly, or serve this directory:

```sh
python3 -m http.server 8940 --bind 127.0.0.1 --directory docs/studies/plain-brief-photography
```

Then open http://127.0.0.1:8940/ . All required images, fonts, styles and scripts are local. Direct file opening was exercised in Chromium, including a saved draft and reload.

## Design and useful refinement

The visual direction uses warm paper, Chinese serif display type, a large sunlit portrait and an offset photographic sequence. Portraits retain a vertical frame; family and environmental photographs keep a landscape frame. An immersive full-bleed candidate was rendered and rejected because it cropped the face and darkened the light that defined the brand.

The first working version required five deliberate actions from a filtered photograph to an equivalent configured inquiry: open, collect, close, open the inquiry, choose Family. The final path takes two: open the photograph, then use its direction. The same photograph and service facts remain visible while writing. The initial version, candidates, actual native records and chronology are preserved under .artifacts/brand-first-40/.

## Verified result

34 main workflow checks and 13 neighboring-action checks pass. Six operated states report zero custom-audit findings and zero axe violations: desktop home, photo detail, desktop inquiry, phone inquiry, short-phone draft menu and 200% text inquiry. The browser recorded no page errors.

Test sizes: 1440×900, 390×844 and 320×568. Text enlargement captures every HTMLElement, including the root, and records the first rerender observation before taking a new snapshot. Required menu and Save controls were measured for clipping and pointer reachability. Original axe incomplete glyph/name cases remain in the evidence and were visually inspected.

A long original Traditional Chinese family brief was entered through the real fields, read from native localStorage, downloaded, imported into a fresh context and reloaded. Failed-write exports and the successful retry are retained.

Full check results and sources: [review](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/brand-first-40/README.md).

## Files

- index.html, style.css, app.js — complete interface.
- credits.html — readable image and type provenance.
- assets/ATTRIBUTION.json — creator, original page, license, local asset and actual download date.
- assets/design-tokens.json — the implemented brand grammar.
- assets/OFL-*.txt — supplied font licenses.

Photography: Zura Modebadze, Elina Fairytale and cottonbro studio through Pexels; Michael Dam through Unsplash. Noto Serif TC and Cormorant Garamond use the SIL Open Font License 1.1. Exact source and license links are attached to each record.


## Current refinement

The date-specific inquiry path stores its actual chosen date in the portable native draft. Narrow and enlarged-text forms give each field usable width, and the service comparison reads as complete plan sections on a small phone. Full authored notes, original saved references and legacy imports remain available.

[Matched original inputs, all attempts and complete native comparisons](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-refinement-44/REPORT.md) record this refinement. The original first handoff remains in the neighboring initial directory.
