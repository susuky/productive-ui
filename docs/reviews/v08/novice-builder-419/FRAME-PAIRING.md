# Public case frame pairing — Kanso 419

The four `deliverable-*.png` images are final product views. None has a strictly matched baseline capture with the same complete note text, viewport, scroll position and editing selection. Use them as final views; the nearby baseline references below are labelled explicitly.

All image paths in this document are relative to `evidence/v08/novice-builder-419/`. No new runtime or screenshot was created for this pairing report.

## Four representative final views

| Final view | Nearest existing baseline reference | Pairing status and actual difference |
|---|---|---|
| `deliverable-desktop-read.png` | `before-desktop-read.png` | **Not matched.** Both show the workshop plan at desktop size. The initial baseline was captured before the actual appended work paragraph. The final view also has the document navigator open and a later complete workspace state. |
| `deliverable-desktop-edit.png` | `before-desktop-active.png` | **Not matched.** The baseline was captured after the work paragraph was appended, with the caret returned to the beginning of the note. The final view selects the five characters `08:30` in the staffing passage and displays the navigator. |
| `deliverable-phone-read.png` | `before-phone-read.png` | **Not matched.** Both use 390 × 844. The initial baseline precedes the appended work paragraph; the final reading view comes from the imported and cold-returned working workspace. |
| `deliverable-phone-edit.png` | `before-phone-active-correction.png` | **Not matched.** Both use 390 × 844 and the original workshop note includes the appended work paragraph. The baseline shows actual entry at the note's end; the final view selects `08:30` in the staffing passage. |

The appended paragraph is:

> 下一步：把等待記錄與重複提問次數放在同一張交接單。

The later complete workspace also contains the new note “下一場工作坊｜交接清單” and its saved continuation. The final native output preserves all original content and includes this executed work.

## Existing same-note, same-destination pair

| Before | After | Executed comparison |
|---|---|---|
| `matched-before-find-staffing.png` | `matched-after-find-staffing.png` | 390 × 844; exact rendered primary-note text matched; both reached the “分工與時間” block. |

The raw record reports `sameNoteText: true`. The target block is `397b0f2f-7f5a-4ae4-bb64-8f2657bd6595`. The baseline arrival is documented by the native search URL target and painted section. The candidate arrival is documented by its native caret block and painted section. The baseline caret read returned no value.

For this pair, a precise case caption is:

**Locate 分工與時間 in the same complete note: three deliberate inputs through workspace search, two through document navigation.**

Count one typing sequence as one input. This record compares the observed locating route; it contains no measured human completion time. See `matched-workflow-route.json` for the raw first record and `matched-workflow-arrival.json` for the qualified arrival comparison.

## Source records

The exact executed capture steps remain in `docs/reviews/v08/novice-builder-419/steps/`:

- `first-populated-frame.mjs` and `first-phone-frame.mjs` — initial baseline reading views.
- `ordinary-correction-save.mjs` — the baseline phone's actual appended work.
- `ordinary-switch-return-keyboard.mjs` — baseline desktop editing view after the saved work.
- `qualify-final-built-product.mjs` — final desktop reading and selected editing views.
- `inspect-expected-excerpt-change-and-final-phone-frames.mjs` — final phone reading and selected editing views.
- `qualify-transfer-and-set-up-matched-baseline-route.mjs` and `measure-matched-baseline-route-and-close-final-browser.mjs` — the actual matched locating route.

The Folio/Index eight-frame set compares two proposed complete-content designs. It is a design-route comparison, not the original-product baseline pair above.
