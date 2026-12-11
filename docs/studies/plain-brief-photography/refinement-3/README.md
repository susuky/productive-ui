# MANRI refinement 3 — offline inquiry reopening

[Open the app](index.html)

After an online visit installs the local assets, a saved inquiry can reopen offline, including after the browser has been fully closed. The existing form, photographs, typography, copy and native JSON format are preserved.

This refinement adds a directory-scoped service worker and its registration script. It caches the local page, scripts, CSS, six images, three fonts and linked credit files. Inquiry data continues to use the existing manri.inquiry.v1 localStorage record.

The operated replay entered the complete original multilingual inquiry, edited the middle of the long text while offline, saved, reloaded, closed the browser, reopened it offline, returned online, downloaded the native JSON and imported it through a filechooser into a new empty profile. All 14 native keys were retained; the existing save/import/download timestamps are recorded separately. The 320 px and 390 × 480 inquiry views retain the original layout.

- [Implementation and replay report](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/manri-refinement-50/README.md)
- [Material sources](credits.html)
- [繁體中文](README.zh-TW.md)

The frozen refinement 2 review remains 91/100. This separate implementation follow-up keeps that original score.
