# Integration188 — Stillwork52 and Bookshop16

Canonical Stillwork now uses the frozen52 implementation. The Bookshop entry and downloadable offline package use refinement16. The public entry changes preserve the original metadata, previous packages, historical evidence and independent scores.

## Operated results

| Product | Complete native result | Visible result |
| --- | --- | --- |
| Stillwork52 | Three full108462-byte workspace comparisons, allowing only the generated export timestamp;7955-character pending document and all3original PNGs retained through fresh import and cold offline reopen | Original images remain in the existing writing toolbar. Saved content, current working copy, other documents, tickets, replies and ordering remain separate and complete. |
| Bookshop16 | Three independent Chrome launches begin already offline before their first file:// navigation. The120935-byte native workspace retains11books,1reservation, complete pending book/cart values and6media occurrences. Only the export timestamp differs. | The actual cart textarea retains both authored leading blank lines. Uploaded covers decode, the complete original5792-byte cover downloads unchanged, and the existing cart and reservation views retain their complete values. |

The Bookshop16 package contains13members and is570818bytes. Its source is [refinement16](../../../../studies/plain-brief-bookshop/refinement-16/index.html); its [complete offline ZIP](../../../../studies/plain-brief-bookshop/packages/bookshop-refinement-16-offline.zip) includes all required assets. Bookshop14 and15 packages remain available as historical artifacts.

## Two observed fixes

The original Bookshop14 process-termination case could lose a pending native write. Frozen15 finishes its existing single-record IndexedDB transaction before acknowledging Save or native export. [Ordinary183](../../ordinary-evolution-183/README.md) retains the complete before/after case and the original failure. The implementation keeps one workspace and the existing native format.

The root integration then found a second, visible defect: native JSON could be completely equal while the restored cart's textarea lost one leading newline. The HTML parser consumes the first LF following a textarea opening tag. Refinement16 adds one markup LF before the escaped value in the six existing textarea renderings; the parser consumes that added character and preserves the complete authored value. The service-worker namespace advances to16. The original15 source, ZIP, failing browser profile, diagnostic frame and native comparison remain retained. The exact change is [bookshop16-leading-lines.patch](bookshop16-leading-lines.patch). See the [HTML parsing rule](https://html.spec.whatwg.org/multipage/parsing.html#parsing-main-inbody).

## Evidence and replay

- [Stillwork52 complete native verification](../../../../../evidence/v08/release-checks/integration-188/canonical-native/verification.json)
- [Bookshop16 complete native verification](../../../../../evidence/v08/release-checks/integration-188/bookshop16-portable/verification.json)
- [Bookshop15 visible cart difference](../../../../../evidence/v08/release-checks/integration-188/bookshop15-portable/diagnostic/complete-cart-difference.json)
- [Canonical source integration](canonical-source.patch)
- [Public entry changes](public-entry.patch)
- [Stillwork native replay](verify-canonical52-native.py)
- [Bookshop16 offline package replay](verify-bookshop16-portable.py)

The actual entry images are captured from the operated native builds: canonical Stillwork52 after reload and Bookshop16 opened from its local offline package at desktop and phone widths. Each was opened and visually inspected. All replay Chrome processes and the owned Stillwork server were closed; shared19544 remained running.

Independent scores remain attached to their reviewed inputs: Stillwork51 scored90 and Bookshop14 scored87 in sealed review180. Refinements52 and16 are newly verified implementations and have no replacement independent score assigned by this integration.
