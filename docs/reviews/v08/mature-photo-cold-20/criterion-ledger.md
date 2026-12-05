# Criterion ledger — mature-photo-cold-20

Frozen against the prewritten rubric. Each product starts with the available weighted points; deductions require an observed product defect. No score was supplied by another reviewer. No product-source reading informed this ledger.

| Criterion | Maximum | S | D | F |
| --- | ---: | ---: | ---: | ---: |
| Complete the central job | 30 | 30 | 30 | 30 |
| Understand and control the work | 15 | 15 | 15 | 15 |
| Visual craft and information hierarchy | 15 | 15 | 15 | 15 |
| Responsive task continuity | 15 | 15 | 15 | 15 |
| Text scaling, keyboard and interaction access | 15 | 15 | 15 | 15 |
| Data/output persistence and recovery | 10 | 10 | 10 | 10 |
| **Total** | **100** | **100** | **100** | **100** |

## S — Squoosh

| Criterion | Evidence and judgment | Deduction |
| --- | --- | ---: |
| Central job | Actual photographs were compressed, resized and downloaded. Quality changes visibly updated output. The opaque output decoded to 1200 × 803 RGB; the transparent output decoded to 480 × 320 RGBA with alpha 0–255. Manual 100% zoom and Fit changed the real preview as expected. `S-real-03-zoom100.jpg`, `S-real-04-fit.jpg`, `S-real-05-resized.jpg`, `S-decode-results.json`. | 0 |
| Understand/control | Source and compressed sides, visible output size, named quality control, Resize toggle and paired downloads made the work understandable. The comparison divider responded to keyboard ArrowRight, 50 → 51, with visible focus. `S-32-keyboard-divider.jpg`, `S-accessibility-tree.txt`. | 0 |
| Visual craft | The photograph remained the central work surface. Codec/edit controls and output size grouped coherently; opening settings changed the available preview size without concealing the primary download actions. The actual preview was visually inspected at large, narrow and short dimensions. `S-real-04-fit.jpg`, `S-base-1024x768.jpg`, `S-baseline-mobile-contact.jpg`. | 0 |
| Responsive continuity | All six baseline viewports had document width equal to viewport width. At 390 × 420 the preview, quality field and downloads stayed usable, and an actual quality-57 output was downloaded. `baseline-matrix.json`, `S-short-2x-quality-completed.jpg`. | 0 |
| Text/keyboard/access | Six full viewport passes plus an expanded short-screen settings pass used real 2× font and numeric line-height values. Root 12 → 24 px; focus, divider and quality access worked. The 2× short layout was visually checked and operated. `S-2x-*-typography.json`, `S-short-settings-typography.json`, `S-32-keyboard-divider.jpg`. | 0 |
| Persistence/recovery | Offline reload retained the image and settings; actual offline re-encoding and download succeeded. A fresh context opened the exported WebP. Decoded offline outputs kept dimensions and alpha. `S-alpha-03-offline.jpg`, `S-alpha-04-fresh-output-reopen.jpg`, `offline-artifact-decode.json`. | 0 |

Adopt: **Yes**. World-class for a user with no design background: **Yes**.

## D — Editable architecture diagram

| Criterion | Evidence and judgment | Deduction |
| --- | --- | ---: |
| Central job | Overview, Upload PDF and Ask a question routes were read and operated. Actual SVG/native exports opened. In the official editor, a label changed and a node group moved; the resulting native save reopened with both edits and the connections retained. `D-route-*.jpg`, `D-svg-reopened.jpg`, `D-native-03-label-edit.jpg`, `D-native-04-edited.jpg`, `D-native-06-fresh-reopened.jpg`. | 0 |
| Understand/control | Route selection provided a clear focus for the architecture; the native export and SVG actions were visible. Tab from Overview reached Upload PDF and Enter activated it. `D-32-keyboard-upload.jpg`, `D-accessibility-tree.txt`. | 0 |
| Visual craft | Restrained color and clear grouping separated ingestion and answer paths. Labels and edges remained understandable after the real 2× SVG layout. Mobile presented a readable sequential explanation with access to the full diagram. `D-base-1440x900.jpg`, `D-2x-1440x900.jpg`, `D-2x-mobile-full-link.jpg`. | 0 |
| Responsive continuity | All six viewport widths matched document width. Narrow/short layouts preserved the route controls, technical relationships and full-diagram link through normal scrolling. `D-baseline-mobile-contact.jpg`, `D-2x-mobile-contact.jpg`, `baseline-matrix.json`. | 0 |
| Text/keyboard/access | Actual HTML and SVG typography doubled, including title 34 → 68 px, section 26 → 52 px and labels 22 → 44 px. No hiding or scaling-down substitution was used. Route keyboard activation worked. `D-2x-*-typography.json`, settled records and screenshots. | 0 |
| Persistence/recovery | Independent enumeration and semantic comparison showed all IDs preserved; edited/reopened geometry, text, group membership and bindings matched. Actual file counts remained 79 elements, 45 text elements, 28 endpoint bindings and 42 bound references, with no dangling references. `D-native-original-inspection.json`, `D-edited-inspection.json`, `D-roundtrip-result.json`. | 0 |

Adopt: **Yes**. World-class for a user with no design background: **Yes**. The documented headless native-picker limitation belongs to the test environment; the official file fallback completed the same user workflow.

## F — Photography cases and delivery

| Criterion | Evidence and judgment | Deduction |
| --- | --- | ---: |
| Central job | Created fictional clients/cases with long mixed-language titles and notes, uploaded real JPEG/PNG photographs, attached feedback to one specific photograph, assembled a two-photo delivery, and downloaded usable HTML/JSON. `F-04-saved-reloaded.jpg`, `F-08-fresh-new-upload.jpg`, `F-13-photo-feedback-reopen.jpg`, `F-18-delivery-saved.jpg`. | 0 |
| Understand/control | Cases, stage, photos, feedback and delivery were accessible in the working layout. Empty search offered Clear. Archive offered Undo; completion states persisted and resolved feedback could be shown again. New-case keyboard activation focused title; Escape returned focus to New case. `F-27-search-empty.jpg`, `F-29-archive-undone.jpg`, `F-30-keyboard-focus.jpg`, `F-39-resolved-observation.jpg`. | 0 |
| Visual craft | The case content and photograph grid carried the hierarchy. Long CJK/English content wrapped in forms and details. Modal photo previews and delivery photographs retained useful proportions. `F-base-1440x900.jpg`, `F-2x-1440x900.jpg`, `F-23-offline-html-photos.jpg`. | 0 |
| Responsive continuity | Six viewport sizes were actually used and visually inspected. Narrow layouts preserved case entry and photo actions; short-phone modal controls remained reachable through scrolling. No horizontal document overflow was observed. `F-baseline-mobile-contact.jpg`, `F-short-photo-baseline.jpg`, `baseline-matrix.json`. | 0 |
| Text/keyboard/access | Six main 2× passes and two photo-modal passes retained real doubled text. At 390 × 420 a fresh 2× modal allowed original-photo download; that file decoded to 1195 × 800. Keyboard modal focus and dismissal were correct. `F-2x-*-typography.json`, `F-final-short-photo-typography.json`, `F-37-final-short-photo-2x.jpg`. | 0 |
| Persistence/recovery | Drafts survived cancel/reopen and reload. A new context imported the backup, retaining the photo-specific feedback. Offline HTML showed both photographs and downloaded originals at 1195 × 800 and 600 × 800. Controlled storage failure preserved the complete form, exposed retry, and succeeded after restoration. `F-21-imported-photo-feedback.jpg`, `F-24-write-failure.jpg`, `F-25-write-recovery-reload.jpg`, `F-26-draft-reload.jpg`, `offline-artifact-decode.json`. | 0 |

Adopt: **Yes**. World-class for a user with no design background: **Yes**.

## Deduction register

No product defect meeting a rubric deduction was observed in this review. All 18 criterion awards are supported above. Failed automation selectors, the unsupported native picker, the hidden-input bypass, transient loading captures, and whitespace-normalization mistakes were retained as test provenance and corrected before judging the corresponding product behavior.
