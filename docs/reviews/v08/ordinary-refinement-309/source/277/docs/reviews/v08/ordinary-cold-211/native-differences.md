# Complete native-difference interpretation

All comparisons recurse through the entire native JSON tree. Array order is significant. Object property-order changes are reported separately; they do not change JSON object meaning. No field was filtered out. Every actual difference is listed below; the linked raw JSON retains complete before/after values, including original media.

## stillwork: Initial import to export

Raw: [native/stillwork-initial-import-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/stillwork-initial-import-full-differences.json)

Differences: 1.

| Native path | Difference | Meaning |
|---|---|---|
| `$.exportedAt` | value | Export timestamp advanced; the entire ordered business workspace is unchanged. |

## stillwork: Input to completed work and deliberate drafts

Raw: [native/stillwork-workflow-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/stillwork-workflow-full-differences.json)

Differences: 14.

| Native path | Difference | Meaning |
|---|---|---|
| `$.exportedAt` | value | Export timestamp advanced; workspace content unaffected. |
| `$.workspace.tickets[0].replies` | array-length | One saved reviewer reply appended; existing reply order retained. |
| `$.workspace.tickets[0].replies[1]` | added | New long mixed-language reply, with its author/date metadata. |
| `$.workspace.tickets[0].draft` | value | The former reply draft was consumed by Save. |
| `$.workspace.notes[1].body` | value | Reviewer replaced document text with the long mixed-language run sheet and saved the later 200% edit. |
| `$.workspace.notes[1].attachments` | array-length | One original attachment appended; existing original remained first. |
| `$.workspace.notes[1].attachments[1]` | added | The reviewer211 original image and its native metadata. |
| `$.workspace.noteDrafts` | array-length | One deliberate unsaved document draft added alongside the existing unrelated draft. |
| `$.workspace.noteDrafts[1]` | added | Pending211 document edit, retained through reload. |
| `$.workspace.selectedNote` | value | Active document selection changed to the worked Night Ferry document. |
| `$.workspace.activity` | array-length | Three workflow activity entries appended. |
| `$.workspace.activity[5]` | added | Saved reply activity for discussion record 1, with its event id and timestamp. |
| `$.workspace.activity[6]` | added | Document Save activity for related record 1, with its event id and timestamp. |
| `$.workspace.activity[7]` | added | Later 200% document Save activity for related record 1, with its event id and timestamp. |

## stillwork: Final workspace to empty-profile restoration

Raw: [native/stillwork-fresh-restore-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/stillwork-fresh-restore-full-differences.json)

Differences: 1.

| Native path | Difference | Meaning |
|---|---|---|
| `$.exportedAt` | value | Export timestamp advanced; the entire ordered business workspace is unchanged. |

## bookshop: Initial import to export

Raw: [native/bookshop-initial-import-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/bookshop-initial-import-full-differences.json)

Differences: 1.

| Native path | Difference | Meaning |
|---|---|---|
| `$.exportedAt` | value | Export timestamp advanced; the entire ordered business workspace is unchanged. |

## bookshop: Input to completed work and deliberate drafts

Raw: [native/bookshop-workflow-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/bookshop-workflow-full-differences.json)

Differences: 14.

| Native path | Difference | Meaning |
|---|---|---|
| `$.exportedAt` | value | Export timestamp advanced; business data unaffected. |
| `$.data.books[8].description` | value | Custom book description replaced with the saved long mixed-language text. |
| `$.data.books[8].coverMedia.id` | value | Replacement-cover identity assigned by the product. |
| `$.data.books[8].coverMedia.name` | value | Original cover filename changed to reviewer211-original.png. |
| `$.data.books[8].coverMedia.lastModified` | value | Replacement-file modification metadata. |
| `$.data.reservations` | array-length | A second reservation was appended; existing reservation and its line-item order preserved. |
| `$.data.reservations[1]` | added | YB-0002 for two copies at NT$475 each; long note retained; collection and Undo leave it pending. |
| `$.data.draft.items` | array-length | The confirmed cart was emptied. |
| `$.data.draft.items[0]` | removed | The former cart line became part of YB-0002. |
| `$.data.draft.name` | value | Customer name cleared after successful reservation. |
| `$.data.draft.contact` | value | Contact cleared after successful reservation. |
| `$.data.draft.pickupDate` | value | Pickup date cleared after successful reservation. |
| `$.data.draft.notes` | value | Cart notes cleared after successful reservation; submitted notes exist on the reservation. |
| `$.data.nextReservation` | value | Next reservation sequence advanced after YB-0002. |

## bookshop: Final workspace to empty-profile restoration

Raw: [native/bookshop-fresh-restore-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/bookshop-fresh-restore-full-differences.json)

Differences: 1.

| Native path | Difference | Meaning |
|---|---|---|
| `$.exportedAt` | value | Export timestamp advanced; the entire ordered business workspace is unchanged. |

## photography: Initial import to export

Raw: [native/photography-initial-import-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/photography-initial-import-full-differences.json)

Differences: 0.

The entire ordered native tree is identical.

## photography: Input to completed work and deliberate drafts

Raw: [native/photography-workflow-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/photography-workflow-full-differences.json)

Differences: 6.

| Native path | Difference | Meaning |
|---|---|---|
| `$.purpose` | value | Purpose received the saved 200% follow-up note. |
| `$.notes` | value | Long mixed-language inquiry notes saved. |
| `$.clientReferences` | array-length | One newly attached original appended after the imported original. |
| `$.clientReferences[1]` | added | reviewer211-original.png and its original data/metadata. |
| `$.updatedAt` | value | Inquiry edit timestamp advanced. |
| `$.savedAt` | value | Explicit save timestamp advanced. |

## photography: Final workspace to empty-profile restoration

Raw: [native/photography-fresh-restore-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/photography-fresh-restore-full-differences.json)

Differences: 0.

The entire ordered native tree is identical.

## morrow: Initial import to export

Raw: [native/morrow-initial-import-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/morrow-initial-import-full-differences.json)

Differences: 0.

The entire ordered native tree is identical.

## morrow: Input to completed work and deliberate drafts

Raw: [native/morrow-workflow-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/morrow-workflow-full-differences.json)

Differences: 8.

| Native path | Difference | Meaning |
|---|---|---|
| `$.jobs[4].art` | value | Saved job now uses the newly attached reviewer211 SVG. |
| `$.jobs[4].quantity` | value | Saved quantity changed to 97; the UI showed 49 A4 press sheets and 77.56 quote. |
| `$.jobs[4].notes` | value | Saved mixed-language production notes. |
| `$.drafts.MP-1043.art` | value | Draft points to the same newly attached SVG. |
| `$.drafts.MP-1043.quantity` | value | Draft quantity changed with the current job; quote comparison was exercised and returned to 97. |
| `$.drafts.MP-1043.notes` | value | Deliberate Pending211 note remains an unsaved draft after reload. |
| `$.artworks` | object-key-order-or-membership | New artwork key appended; existing original SVG strings and key order retained. |
| `$.artworks.reviewer211-original.svg` | added | Exact newly attached reviewer SVG source. |

## morrow: Final workspace to empty-profile restoration

Raw: [native/morrow-fresh-restore-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/morrow-fresh-restore-full-differences.json)

Differences: 0.

The entire ordered native tree is identical.

## frame: Initial import to export

Raw: [native/frame-initial-import-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/frame-initial-import-full-differences.json)

Differences: 1.

| Native path | Difference | Meaning |
|---|---|---|
| `$.exportedAt` | value | Export timestamp advanced; the entire ordered business workspace is unchanged. |

## frame: Input to completed work and deliberate drafts

Raw: [native/frame-workflow-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/frame-workflow-full-differences.json)

Differences: 13.

| Native path | Difference | Meaning |
|---|---|---|
| `$.exportedAt` | value | Export timestamp advanced. |
| `$.records` | array-length | Initial incomplete draft was completed and saved as an eighth record. |
| `$.records[7]` | added | Grandma portrait job saved with dimensions/materials/original/notes; production status confirmed. |
| `$.drafts[0].height` | value | Missing height completed, then edited to 60.3 cm at 200%. |
| `$.drafts[0].frame` | value | Material selection changed from wood to aluminum. |
| `$.drafts[0].glass` | value | Glass changed to low reflection. |
| `$.drafts[0].status` | value | Confirmed into production after testing status Undo. |
| `$.drafts[0].notes` | value | Saved long notes plus deliberate Pending211 unsaved edit. |
| `$.drafts[0].photo.data` | value | Reviewer replaced the draft portrait with the reviewer original via the visible photo control. |
| `$.drafts[0].photo.name` | value | Replacement original filename. |
| `$.drafts[0].photo.size` | value | Replacement original byte count. |
| `$.drafts[0].updatedAt` | value | Draft edit timestamp advanced. |
| `$.settings` | object-key-order-or-membership | Object property serialization order changed; values are unchanged. |

## frame: Final workspace to empty-profile restoration

Raw: [native/frame-fresh-restore-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/frame-fresh-restore-full-differences.json)

Differences: 1.

| Native path | Difference | Meaning |
|---|---|---|
| `$.exportedAt` | value | Export timestamp advanced; the entire ordered business workspace is unchanged. |

## Bookshop: portable-restore

Raw: [native/bookshop-portable-restore-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/bookshop-portable-restore-full-differences.json)

| Native path | Difference | Meaning |
|---|---|---|
| `$.exportedAt` | value | Export timestamp advanced. |

## Bookshop: portable-save

Raw: [native/bookshop-portable-save-full-differences.json](../../../../evidence/v08/ordinary-cold-211/native/bookshop-portable-save-full-differences.json)

| Native path | Difference | Meaning |
|---|---|---|
| `$.exportedAt` | value | Export timestamp advanced. |
| `$.data.books[8].price` | value | The reviewer changed the current catalog price from NT$475 to NT$476 through the local-file UI; historical reservation prices remain unchanged. |
