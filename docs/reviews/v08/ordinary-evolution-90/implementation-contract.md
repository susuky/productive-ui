# Evolution 90 — implementation contract

The sealed Review 88 remains the source of the repair scope. Its scores, rubric and evidence are unchanged. This implementation is prepared for a new independent review; it does not assign replacement scores.

## Exact inputs and boundaries

| Product | Baseline | New isolated version |
|---|---|---|
| Stillwork | refinement-41/demo | refinement-42/demo |
| Margin / 頁邊 | refinement-4 | refinement-5 |
| Manri / 慢日 | refinement-7 | refinement-8 |

All original English and Traditional Chinese authored text, native IDs, record relationships, selected images and image credits come from the complete Review 88 native inputs and exports. The application UI performs creation, editing, save, export and import. Frozen baseline files and Review 88 outputs are read only.

The owned implementation and evidence directories are `.artifacts/ordinary-evolution-90`, `docs/reviews/v08/ordinary-evolution-90` and `evidence/v08/ordinary-evolution-90`. Only the three new product directories above are edited. Existing dependencies, fonts and photographs are referenced in place.

## Repair scope

| Finding | Intended observable change |
|---|---|
| SW-01 | The opened Document actions panel and all required controls fit the visible viewport. |
| SW-02 | The phone conversation gives the active writing task a compact fixed header. |
| SW-03 | Workspace backup has a visible desktop header entry. |
| SW-04 | Linked conversation return is visible beside document actions. |
| SW-05 | Undo and Redo are both visible native editor actions. |
| SW-06 | Contact information is readable in the conversation without opening a duplicate-information dialog. |
| SW-07 | Two actual normal desktop/phone compositions are rendered and compared before choosing the first-use design. |
| BK-01 | Pending selections and completed reservations use distinct, direct state labels. |
| BK-02 | Completion reaches the actual reserved books after a compact identity and pickup summary. |
| BK-03 | The edit heading uses a shorter task name within the same native dialog. |
| BK-04 | Edit and download sit in the reservation's opening metadata. |
| BK-05 | The measured small navigation, history and dialog targets are at least 44 × 44 px. |
| PH-01 | Save and email handoff share the form's completion actions. |
| PH-02 | Each reference-photo removal target is at least 44 × 44 px. |
| PH-03 | The complete native long brief grows with its content and remains editable. |
| PH-04 | Draft transfer stays within the existing inquiry header. |
| PH-05 | Recipient and the real EML download action are adjacent and reachable together in the short viewport. |

## Validation protocol

Normal and genuinely doubled text are recorded at 1440 × 960, 390 × 844, 320 × 568 and 390 × 480. Each doubled state starts from fresh navigation and captures every nonroot Element's original computed font-size and numeric line-height before assigning exactly twice each value once, including input, select and textarea text. Root font-size stays 16 px and zoom stays 1. The helper does not change native appearance, field-sizing, min-width, content or application DOM.

Actual opened menu and dialog control bounds, painted labels and native clickability accompany the page-width measurement. Full original inputs, middle edits, native Undo/Redo, save/reload, native TXT/JSON/EML downloads and fresh-context import remain observable. A whole browser close and restart with offline enabled before the first navigation must recover complete data, relationships, photographs and credits.

The runtime checks root disk use below 80%, uses one owned browser process, retains failed attempts and source preimages, and removes only its own profiles/cache after completion. No Git operations or content digests are used.
