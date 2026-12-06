# 頁邊 refinement 2 — completed actions and the first mobile book

## Delivered result

At320px with actual text and numeric line height doubled, the completed reservation's **恢復待取** action changes from four lines /214px high to one line /70px high. The 已取 and 待取 states remain complete horizontal words. The mobile shelf gives its first frame to books, retaining its existing navigation, categories and search.

Only refinement.css and the service-worker cache version change. Application code, data schema, full names, notes, native IDs and record relationships are unchanged. The original refinement1 and ordinary62's **92/100** judgment remain frozen.

[Use refinement2](../../../studies/plain-brief-bookshop/refinement-2/) · [Frozen refinement1](../../../studies/plain-brief-bookshop/refinement-1/) · [Complete local app](../../../studies/plain-brief-bookshop/refinement-2/yebian-refinement-2.zip) · [Original independent judgment](../ordinary-cold-62/bookshop-ui-verdict-sealed.md).

## Matched observations

Both versions import the same original ordinary62 native file through the real interface: eight books, one collected reservation with two book references and three copies, its complete multilingual contact/note, and the complete unsent plant-book draft.

| Exact state | Refinement1 | Refinement2 |
|---|---:|---:|
|320×780,2× text: restore-action line count|4|1|
|320×780,2× text: restore-action height|214px|70px|
|320×780,2× text: status line count|2|1|
|390×480,2× text: restore-action line count|2|1|
|390×480,2× text: first book top|477.796875px|292.390625px|
|390×480,normal: first book top|251.609375px|185px|
|1440×1000,normal: first book top|335.234375px|335.234375px|

The complete normal mobile featured card ends at387.65625px. At enlarged text, the first book title, author and cover begin in the initial short frame. The primary action remains reachable after reading the full reservation.

The root stays16px. Every non-root HTML element's computed font and numeric line height are doubled before each enlarged-state observation; raw per-element results are retained. Native control appearance is preserved.

- [320px enlarged action: before](../../../../evidence/v08/bookshop-refinement-66/attempt2/before-320x780-2x-record-actions.jpg) · [after](../../../../evidence/v08/bookshop-refinement-66/attempt2/after-320x780-2x-record-actions.jpg).
- [390×480 enlarged first frame: before](../../../../evidence/v08/bookshop-refinement-66/attempt2/before-390x480-2x-shelf.jpg) · [after](../../../../evidence/v08/bookshop-refinement-66/attempt2/after-390x480-2x-shelf.jpg).
- [Complete measurements and48 checks](../../../../evidence/v08/bookshop-refinement-66/attempt2/report.json).
- [Exact source patch](../../../../evidence/v08/bookshop-refinement-66/source.patch).

## Complete data and actual Undo

In both versions, Restore changes the collected record to pending, and actual Undo returns its original collected status. A recursive comparison of the entire workspace finds exactly one changed field: the existing transition implementation records a new reservations[0].updatedAt for that action. All authored content, IDs, book references, quantities, price snapshots, drafts and other fields are exact.

A separate clean candidate profile imports the same full native file, exports through the UI, closes the entire browser, and launches offline before its first navigation. The cached app returnsHTTP200 from the service worker. The complete saved note and unsent draft are read through their UI. The new native export preserves the entire data object exactly; only the export envelope's exportedAt changes.

[Complete native comparison](../../../../evidence/v08/bookshop-refinement-66/attempt2/native-comparison.json) · [Offline original draft](../../../../evidence/v08/bookshop-refinement-66/attempt2/offline-full-draft.jpg).

## Attempts and replay

Attempt1 exposed an incorrect test expectation: it expected the existing Undo action to keep its action timestamp. The full differences showed only updatedAt, and direct inspection confirmed this behavior already existed in refinement1. Attempt2 operates Restore/Undo in **both** versions and requires every other original field to remain exact. Attempt1 and all its captures remain published.

Final replay: **48/48 passed, zero page errors**. This is the matched implementation replay; the independent92/100 score still belongs to refinement1.

Serve docs on127.0.0.1:19544 and run replay.py using the supplied Python/Playwright environment. Each run creates a new numbered evidence directory. prepare.py records the exact two-file candidate construction.
