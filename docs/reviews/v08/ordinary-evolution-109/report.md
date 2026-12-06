# Ordinary evolution 109 — six specific successor fixes

The six deductions from the frozen ordinary-cold-103 review are implemented in three new successors:

- [Stillwork 44](../../../studies/stillwork/refinement-44/demo/)
- [Bookshop 7](../../../studies/plain-brief-bookshop/refinement-7/)
- [Photography 10](../../../studies/plain-brief-photography/refinement-10/)

The original [Phase 1 scores](../ordinary-cold-103/phase1.md) remain **98 / 91 / 91**. The original [Phase 2 answers](../ordinary-cold-103/phase2.md) remain **No / Conditional / Conditional**. This builder report records implementation and verification; a new independent reviewer can assess the successors.

## The six changes and their observed outcomes

| Original deduction | Successor implementation | Actual A/B outcome |
|---|---|---|
| Stillwork desktop true2x sidebar clipped “Stillwork” and “Conversations” | Desktop workspace uses a two-column grid. The rail takes its minimum content width from its labels; the wordmark can wrap. | At 1440 × 960, normal rail width remains 190px. At true2x it becomes 245px. All four label ranges fit, and Conversations, Analytics and Documents were operated at true2x. |
| Book covers lacked individual personality | Each existing cover kind gets a distinct composition while keeping the shared palette, paper, spine and catalogue rhythm. | Matched desktop captures show different placement and framing for the folded-paper, botanical, dining, night, typography and sea covers. Existing book titles and authors remain complete. |
| Pickup address and hours were absent from the actual reservation and TXT | A centralized owner setting supplies shop name, address, hours and demo status. Every new reservation stores a pickup snapshot. | Address/hours appear before confirmation, on the receipt and record, and in native TXT. Changing the owner address from demonstration street 1 to street 2 preserved street 1 on r-3; new r-4 used street 2. |
| At 320px true2x, a long title lost readable width | Narrow cart hides the decorative miniature, gives the title a full grid row, and places removal beside quantity after the price. | The same complete 68-unit title increased from **157px to 282px** at the same **32px font size**. The final title starts at y=191.6px, with no extra removal-only row. Native reservation completed at 320px true2x. |
| Photography asked visitors to supply the recipient | The footer owner entry saves studio name/email. Handoff displays a read-only destination; TXT and EML use that setting. | A reproduced the empty-recipient validation stop. B downloaded EML at 390 × 480 true2x with the owner-configured address and no recipient input in the visitor handoff. |
| Photography attribution JSON opened as a page | Existing attribution anchor receives the native download attribute. | A navigated to raw JSON with zero download events. B produced a native `manri-assets.json` download, including during cold offline operation. |

Primary visual evidence:

- Stillwork [A true2x](../../../../evidence/v08/ordinary-evolution-109/stillwork-A-documents-1440x960-true2x.jpg) and [B true2x](../../../../evidence/v08/ordinary-evolution-109/stillwork-B-documents-1440x960-true2x.jpg).
- Bookshop [A catalogue](../../../../evidence/v08/ordinary-evolution-109/bookshop-A-catalogue-1440x960-normal.jpg), [B catalogue](../../../../evidence/v08/ordinary-evolution-109/bookshop-B-catalogue-1440x960-normal.jpg), and [individual cover compositions](../../../../evidence/v08/ordinary-evolution-109/bookshop-B-final-cover-compositions.jpg).
- Long title [A at 320px true2x](../../../../evidence/v08/ordinary-evolution-109/bookshop-A-cart-320x568-true2x.jpg) and [final B at 320px true2x](../../../../evidence/v08/ordinary-evolution-109/bookshop-B-final-fresh-cart-320x568-true2x.jpg).
- Photography [configured handoff at 390 × 480 true2x](../../../../evidence/v08/ordinary-evolution-109/photography-B-handoff-390x480-true2x.jpg).

## Operating facts and owner controls

The authorized source briefs describe fictional demonstration businesses. Their operating defaults are explicitly marked as demonstrations and centralized in two new `owner-config.js` files.

| Product | Default configuration | Native owner entry |
|---|---|---|
| 頁邊 | 台南市中西區示範街 1 號（虛構示範地址）; 週二至週日 13:00–20:00；週一休息; `demo: true` | Existing 書目管理 dialog → 店家設定 in its existing action area |
| 慢日 MANRI | `hello@manri.example`; `demo: true` | 工作室設定 inside the existing footer link group |

The bookstore owner form saves settings with the same native workspace. New reservations retain `pickup: {name, address, hours, demo}`; older imported reservations keep their original payload and display the current shop settings when no historical snapshot exists. Both native TXT and the visible receipt use the reservation snapshot.

The photography draft carries `studio: {name, email, demo}`. Native import, export and persistence retain it. The destination is displayed as text in the handoff; visitor fields remain their name, contact and shooting requirements. Import rejects an incomplete or multiline recipient before generating an EML header. A native invalid-recipient import was exercised and retained the existing full draft.

For the explicit owner-flow test, the bookstore settings included a labeled demonstration extension to 21:00 on December 19, and the studio address was `studio+ordinary103@example.org`. These are recorded fixture values, separate from the defaults above.

## Complete native data and editing

All work used the complete native 103 fixtures. Product data was introduced through the products’ own import controls, and further edits used native controls. Full Unicode content, paragraph breaks, URLs and end markers were preserved.

### Stillwork

The workspace contains conversation 1 with its complete 2,686 UTF-16-unit message and one full reply; notes remain in order **[2, 1]**. Note 1 retains its relationship to conversation 1. Note 2 remains complete at 2,710 units.

The 2,752-unit document was edited in its middle. The final first occurrence of 14:45 became 14:55. Visible Undo and Redo were operated, followed by Save and reload. Source-to-successor differences are the intentional document edit and the two native activity entries from saving. Every conversation, reply, other note field, note order and relationship remained intact. Native workspace JSON, notes JSON and reply TXT were downloaded.

### Bookshop

All nine books retain their exact original objects and order:

`river, pages, plant, table, night, type, sea, small, book-1`

The original reservations r-1 and r-2 remain exactly equal as parsed payload objects. Their statuses remain collected and pending.

The same two reservation scenarios were performed again through the UI:

| Reservation | Ordered book IDs / quantities | Status | Pickup snapshot |
|---|---|---|---|
| r-3 | book-1 × 2, river × 1, type × 1 | collected | Demonstration street 1 |
| r-4 | pages × 1 | pending | Demonstration street 2 |

The names, contact fields, dates, complete notes, item snapshots and statuses match the original scenario fields. The r-3 and r-4 notes retain all 2,686 and 2,707 units respectively. Their native TXT receipts include the full notes and pickup information. Native keyboard Undo/Redo was exercised in the middle of the reservation notes; the original full fixture was restored before confirmation. The visible collected-status Undo was also operated before completing the status change again.

The cold-offline workspace additionally retains a complete unsubmitted cart: ordered IDs **book-1, river, type**, quantities **2, 1, 1**, full contact/date fields and the complete 2,686-unit notes.

### Photography

All original inquiry fields remain exact, including the full 2,759-unit notes, full purpose, fixed date, timing, location, name and contact. Reference IDs remain in order:

`brand-hands, portrait-smile`

Native keyboard Undo/Redo, Save and reload were performed. Native JSON, TXT and EML were downloaded. Both online and offline EMLs were parsed as MIME: the decoded body equals the native TXT, the recipient equals the owner setting, and the attached JSON retains all inquiry fields and reference IDs. JSON-versus-attachment differences are the product’s two regenerated timestamps, `updatedAt` and `savedAt`.

The Python MIME decoder reports 2,756 Unicode code points for the same notes whose JavaScript string length is 2,759 UTF-16 units. Full string comparisons pass.

## Fresh import and cold offline continuation

| Check | Stillwork | Bookshop | Photography |
|---|---|---|---|
| Fresh browser profile, native import, native re-export | Complete workspace: zero differences | Complete workspace: zero differences | Only updatedAt and savedAt change |
| Browser fully closed; new browser starts offline before first navigation | Complete workspace: zero differences | Complete workspace including owner settings, both pickup snapshots and the unsubmitted cart: zero differences | Only updatedAt and savedAt change |
| Offline visible content | Entire edited document and original relationships | Full cart text, original item order and quantities | 14/14 rendered image elements loaded; credits and attribution JSON retained |
| Offline native outputs | Workspace JSON | Workspace JSON | Draft JSON, TXT, EML and attribution JSON |

The valid cold-offline run began after a documented graceful browser close. Its new browser had three `about:blank` pages and `navigator.onLine === false` before navigation. All three first product responses came from their Service Workers.

See the [full verification](../../../../evidence/v08/ordinary-evolution-109/verification.json), [cold-offline evidence](../../../../evidence/v08/ordinary-evolution-109/cold-offline-evidence.json), [decoded MIME checks](../../../../evidence/v08/ordinary-evolution-109/eml-decoded-checks.json) and [source-to-successor payload differences](../../../../evidence/v08/ordinary-evolution-109/source-to-successor-payload-differences.json). Native downloaded files remain in the evidence directory.

## Representative text scaling

The test used the four requested sizes with relevant states:

- 1440 × 960: Stillwork documents and bookstore catalogue, matched A/B.
- 390 × 844: final bookstore catalogue.
- 320 × 568: long-title cart, matched A/B, including the final fresh-profile rendering.
- 390 × 480: photography handoff A/B and the new owner setting dialog.

Each measurement first captures every non-root Element’s computed font and line height, including SVG. A constructed stylesheet in `adoptedStyleSheets` doubles each finite font and numeric line height, keeps root 16px and zoom 1, and leaves native appearance unchanged. Measurements wait for transitions to settle. Newly rendered content receives a new normal baseline.

The record contains 24 normal/true2x measurements, including preserved intermediate captures. Numeric font and line-height mismatches are zero, native appearance changes are zero, and horizontal page overflow is zero. Native computed `normal` line heights are reported as unknown. Photography includes six visible elements with nonnumeric line heights in the recorded states; those values are not counted as successful numeric doubling.

[Viewport records](../../../../evidence/v08/ordinary-evolution-109/viewport-summary.json) retain each state’s element/SVG counts, geometry and unknown values.

## Minimal staged shipping patch

The patch is prepared in [staged-skill.patch](staged-skill.patch); its three full source files live under `evidence/v08/ordinary-evolution-109/staged-skill/`.

The catalog adds focused bookstore/pickup aliases to `field-notes`. Search separates recognized CJK keyword aliases before the existing word matching, with longer aliases first and unmatched text retained. The existing action-outcome rule gains one sentence requiring pickup locations/hours and inquiry recipients to come from the brief or owner configuration, with owner setup outside visitor tasks and fictional defaults labeled. The nearest catalog entry adds the pickup-before-reservation/receipt application.

| Actual CLI query | Original | Staged |
|---|---|---|
| 台南 獨立書店 選書 預留 取書 | 0 results | field-notes; 台南 remains unmatched |
| 台南獨立書店選書預留取書 | 0 results | field-notes; 台南 remains unmatched |
| 書店 閱讀 獨立出版 書籍 | 0 results | field-notes |
| independent bookshop books reservation pickup | field-notes; books/pickup unmatched | field-notes; no unmatched terms |
| 台南 bookshop 預留取書 | field-notes; 台南 and 預留取書 unmatched | field-notes; 台南 unmatched |
| 急診 病床 分流 | 0 results | 0 results |

The [raw A/B CLI results](../../../../evidence/v08/ordinary-evolution-109/catalog-search-ab.json) include exact queries and outputs. The staged entry was run again successfully after its source snapshot moved into evidence. Expert reservations and the original Phase 2 verdicts remain unchanged.

## Preserved failures and finalization

The evidence keeps the actual intermediate outcomes:

- Original A clipping, narrow-title layout, missing pickup facts, blank-recipient stop and raw-JSON navigation.
- The first typing attempt emitted five edits; a single Undo reversed the last character. A subsequent single native insertion verified one-step whole-edit Undo/Redo.
- Initial B mobile composition restored title width but placed removal on an extra row. It was revised to share the quantity row.
- The existing B test profile initially retained the previous CSS through its Service Worker. CSS/cache versions were advanced; the final fresh profile loaded `evolution.css?v=109b` and the final grid composition.
- Automation assumed an import label and a catalogue class, used an ambiguous close selector, and sought a collected reservation in the pending filter. These locator failures are recorded separately from product behavior.
- A later automation toggle closed the Stillwork Backup menu before export. The outstanding download promise terminated the worker after the locator timeout. The [original error](../../../../evidence/v08/ordinary-evolution-109/worker-failure-original.txt) is retained. A recovered single worker completed a new graceful-close/cold-offline run.
- The first finalization helper used a .js extension in an ESM repository. It failed before actions; the helper was renamed .cjs and completed.

The [action log](../../../../evidence/v08/ordinary-evolution-109/actions.json) preserves these steps. All nine successor JavaScript files pass syntax checks; the staged catalog parses and runs. Complete source preimages, complete after-source copies, patch mappings and evidence inventory are in the [manifest](manifest.json) and [successor patch](successors.patch).

The three owned browser profiles were closed and deleted. No owned browser process remains. Root filesystem usage is **76%**. The shared HTTP server on 19544 remains available. Original products 43/6/9, original 103 review files and their scores were preserved.
