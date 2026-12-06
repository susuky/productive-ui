# 頁邊書店 — independent UI verdict (sealed)

**92/100 · Daily adoption: Yes · World class: Conditional · First-look attraction: 8/10**

I would use this as the requested local bookshop workstation. Browsing, reserving multiple books, editing long multilingual details, finding the customer, marking collection and carrying the working data to another browser are coherent and dependable. The paper palette, Chinese serif typography and illustrated book covers make it inviting. The world-class verdict is conditional on refining narrow-screen label and action wrapping.

| Dimension | Score |
|---|---:|
| First-look attraction and identity | 12/15 |
| Hierarchy and reading clarity | 20/20 |
| Main work and task continuity | 25/25 |
| Saving, recovery and native portability | 20/20 |
| Responsive, keyboard and text enlargement | 15/20 |
| **Total** | **92/100** |

## Deductions, reproduction and images

- **−3, visual judgment:** Open the fresh 1440 × 1000 catalogue and inspect its narrow version. The paper-and-cover language is attractive and coherent, but follows one poster-cover vocabulary and repeated catalogue rhythm. My sealed first-look attraction was 8/10. Images: bookshop-01-first-desktop.jpg and bookshop-29-narrow-shelf.jpg.
- **−1, status wrapping:** Open YB-0001 with the original long reader name at 320 × 800 or 390 × 480. The small 待取 status beside it wraps vertically. The name itself remains complete. Images: bookshop-17-narrow-reservation-detail.jpg and bookshop-18-short-reservation-detail.jpg.
- **−3, enlarged action wrapping:** At 320 px, double actual computed text, mark the reservation collected and reapply enlargement to the rendered result. 恢復待取 becomes a tall one-character-per-line button; adjacent action links also break awkwardly. Image: bookshop-26-narrow-text2x-collected-final.jpg. The action was operable; the cost is reading and visual clarity.
- **−1, short enlarged initial view:** At 390 × 480 and actual 2× text, brand/navigation, hero and category rows consume the first viewport. No book is visible before scrolling. Image: bookshop-31-short-text2x-shelf.jpg.

## Completed ordinary work

The bookshop section of external-original.json was authored before testing: a long bilingual reader name, contact details, four paragraphs of Chinese/English/Japanese notes, a specific middle change and an offline continuation.

I searched by author, opened the book description, reserved two copies of 沿著河，慢慢走 and one of 字裡，有風景, and entered the complete author text. Closing and reopening the draft preserved every field. A real keyboard selection replaced only the target middle sentence; Ctrl+Z recovered the full original, then I reapplied the intended change. All complete-string comparisons passed. Screenshots 06–11 and bookshop-draft-middle-complete.json retain the sequence.

Confirmation produced YB-0001, three books and NT$ 1,240. Its native TXT reservation slip includes the complete name, contact and note. I entered the staff reservation book, searched Élodie and YB-0001, opened the record and later marked it collected. The visible 復原 restored pending status, and marking collected again completed the business action.

## Offline and true 2× operation

I completely closed the source browser, relaunched its persistent profile with offline already enabled, reopened the reservation through the UI and recovered every field. At 390 × 480 with actual 2× text, I appended the complete authored handover and saved it. At 320 px with 2× text, I completed pickup and Undo. A second complete long draft for 巷子裡的植物課 was entered while enlarged and left unsent.

I personally inspected desktop, narrow and short-phone images. The temporary stylesheet fixed the HTML root, doubled every computed body/descendant font size and every numeric line height, and retained appearance. Newly rendered states were measured and enlarged again. All recorded font/numeric-line checks passed. Examples cover 269 catalogue elements, 125 detail elements, 109 edit elements and 121 desktop staff elements; nonnumeric normal line heights were recorded separately.

## Native transfer and all-field comparison

Through 書目與資料 → 匯出全部資料, I downloaded native JSON. A second empty profile imported it via the actual file input and 匯入並取代. I closed that complete browser, reopened it offline and exported again.

All **118 recursive comparison rows** match except the export timestamp:

| Field | Source | Restored |
|---|---|---|
| $.exportedAt | 2026-12-06T10:04:58.978Z | 2026-12-06T10:05:16.376Z |

All eight book IDs are preserved. Reservation r-1 / YB-0001 keeps collected status, createdAt, updatedAt, complete notes and its river/type references with quantities 2/1. The unfinished draft retains its plant reference, quantity, full name/contact/note and December 24 date. Every reference resolves to the retained catalogue. Counters remain nextReservation=2 and nextBook=1. Imported UI fields matched both the completed record and the complete second draft.

Complete evidence: bookshop-native-source.json, bookshop-native-import-reopened.json, bookshop-native-all-fields-comparison.json, bookshop-native-relations.json, bookshop-import-ui-original-comparison.json, bookshop-offline-cold-reopen-complete.json and the reservation slip.

## Seal

No blocking product operation failed in the tested journey. The deductions above are observed layout issues and the sealed first-look aesthetic judgment. This verdict is frozen before reading productive-ui, application source, README, other reviews or competitor repositories. Evidence is in evidence/v08/ordinary-cold-62/.
