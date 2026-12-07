# Ordinary apps — implementation 156

The successor sources address the complete ordinary-app deduction ledger from immutable reviewer151. The final source set is 16 files: 13 changed files and 3 unchanged support files. The unified patch has 601 lines. Source is frozen; canonical integration and the fresh independent observation pass belong to root.

## Source scope

| App | Immutable input | Frozen successor |
| --- | --- | --- |
| Stillwork | docs/demo (refinement48) | docs/studies/stillwork/refinement-49/demo |
| 頁邊 | docs/studies/plain-brief-bookshop/refinement-11 | docs/studies/plain-brief-bookshop/refinement-12 |
| MANRI | docs/studies/plain-brief-photography (refinement14) | docs/studies/plain-brief-photography/refinement-15 |

The exact per-file source/preimage/postimage mapping is in [source-manifest.json](../../../../evidence/v08/ordinary-evolution-156/source-manifest.json). The complete [patch](../../../../evidence/v08/ordinary-evolution-156/source-changes.patch) retains the original source labels and successor paths.

## Stillwork

The selected composition combines alternative A's desktop rail and compact four-record index with alternative B's mobile 16 px full-title scale and title/body divider. Root directly viewed both desktop alternatives and both 390 × 480 true2× alternatives before selecting this combination. The original A/B frames remain in the evidence directory. The implementation agent subsequently viewed the normal mobile title/body rhythm; root viewed the final short-viewport captures.

Navigation rows show a two-line title excerpt plus document context. The manuscript keeps its complete native 91-character title in the editable title field, with natural height. The body follows a visible divider. No stored title, body, document, conversation, reply, relation, or draft was shortened or removed.

Entry behavior follows the app's existing purpose. A fresh workspace begins with the conversation composer and its existing New document action. The composer now has a bounded, natural writing area instead of filling a large blank panel. Its heading is a native h1. A returning workspace resumes the selected view and work; a legacy document-only workspace opens its selected document. The view preference is separate from the existing native export schema. The preserved empty/default/return captures and native export demonstrate those distinct states.

Stillwork already owns document history. Its history now groups contiguous insertion using native beforeinput/input type, editor field, caret continuity, composition, and cursor/selection boundaries. Line break and paragraph insertion belong to the same insertion kind, so a continuous paragraph does not leave its first or last newline behind. Snapshots retain full title/body text, selection, and scroll state. Pointer, navigation, blur, composition, and selection changes form natural boundaries. New edits after Undo discard the obsolete redo branch.

## 頁邊 bookshop

Mobile navigation and desk controls now use the existing rows: brand/cart first, navigation next, then status and search together. The desktop desk heading remains; the redundant mobile desk heading yields space to records. Status selection synchronizes with the desktop pressed filter when resizing. Record labels and actions retain room at true2×.

A compact cart title opens the existing complete book detail. Returning to the cart retains all notes and selected items. The full 132-character native title remains in the catalogue and receipts.

Continuous prose persists without rewriting storage-status text on every key. Status writes are deduplicated. Prose summary feedback occurs when the field interaction completes. A focusout event whose next target is a button lets that completed action own the feedback. This also fixes the observed Save click failure: inserting a draft-status block during mousedown/focusout had shifted the Save button before mouseup.

## MANRI

The mobile brand and headline use a practical baseline scale (22 px and 24 px), and the primary image uses a 16:9 frame. Inquiry and the navigation menu share the brand row. The existing navigation destinations remain in the menu; selecting a destination or pressing Escape closes it and restores the appropriate focus.

Continuous prose persists quietly. Plan, people, date, and other completed selections continue to update the inquiry summary and price promptly. The native editor DOM remains stable. Observer-driven textarea style rewrites were removed; CSS field sizing gives the text area natural height. The eight original JPEGs, selected reference objects, original credits, and complete native draft remain available offline.

## Observed native Undo mechanism

The exact small reproduction is in [native-undo-baseline.html](../../../../evidence/v08/ordinary-evolution-156/replay/native-undo-baseline.html), [native-undo-status.html](../../../../evidence/v08/ordinary-evolution-156/replay/native-undo-status.html), and [native-undo-minimal-reproduction.json](../../../../evidence/v08/ordinary-evolution-156/native-undo-minimal-reproduction.json). In the recorded Chromium build, typing in an unchanged native textarea forms one Undo insertion. Assigning a sibling status element's textContent on each input fragments that same insertion into one-character Undo units. The textarea itself stays mounted in both cases.

The implementation removes those repeated prose-time DOM writes and retains native history where the app uses a native editor. Stillwork's existing application history uses event and selection boundaries. Validation also covers the first insertion after an explicit Save, where a single Saved → editing mutation can split the first character from the rest.

A concise reference lesson for root: preserve the editor's native transaction as well as its node identity; deduplicate status writes and defer prose-only feedback until an interaction boundary. Verify real focus and compare the entire expected insertion before assessing Undo/Redo.

## Evidence corrections

The earlier Book warm keyboard conclusions are explicitly invalid. Programmatic focus raced the dialog's scheduled autofocus, so typing went to another field while a weak helper reported unchanged target text as a successful Undo. The corrected run clicks the actual editor, records the active element and selection, constructs the full expected insertion, and compares typing, Undo, Redo, replacement, and redo branching against that complete string.

All three corrected Book editor cases start from the exact original151 native export imported through the UI. Full details, retained first failures, and the authoritative file chain are in [validation.md](validation.md). No earlier helper success count enters the final summary.
