# Independent UI review — ordinary-cold-197

## Sealed result

The three supplied inputs pass daily acceptance. 頁邊 and MANRI meet this review's preregistered world-class gate for the operated workloads. Stillwork scores 91/100, below the registered 92-point gate. Its concrete remaining issue is the cold-start keyboard sequence; the first empty composition and transfer surface also have less visual refinement.

| Exact operated input | Task fit /20 | Interaction /20 | Data /20 | Accessibility /15 | Craft /15 | Offline /10 | Total | Daily | World-class gate |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| Stillwork current docs/demo/ — refinement 52 |18|18|20|13|12|10|91|Pass|Below 92|
| 頁邊 refinement-16 and supplied offline ZIP |19|19|20|14|13|10|95|Pass|Pass for operated workload|
| MANRI current photography entry — refinement 19 |19|18|20|14|13|10|94|Pass|Pass for operated workload|

The rubric, categories, first-impression protocol and gates were written before any UI was opened. No Productive UI Skill, earlier review, competitor repository, builder report or application source logic was read before this seal. These scores are the reviewer's judgments of the exact supplied inputs under the registered rubric.

## Authored ordinary work

Stillwork received a fictional café handoff, original cover image, tasting feedback and supplier confirmation. A new supplier conversation was linked to the opening document, a reply was saved with Ctrl+Enter, and archive/Undo restored the conversation. The final workload contains three documents, one conversation, one saved reply, an image attachment and its document/conversation relationship. Native typing undo, saving and reloading were exercised.

頁邊 received two fictional books: 雨停以後的路 / Roads After Rain by 林又禾, and 夜班的植物 by 周見山. The first uses an original 720×1000 PNG cover, original description and salon note. The UI offers availability state rather than stock count. The reviewer searched the new title, reserved it as 林美禾 for 2026-12-11, downloaded the receipt, marked the order collected and restored it to pending. The uploaded portrait cover uses object-fit: contain; its top and bottom original markers remain visible.

MANRI is a portfolio and client inquiry product, so the exhibition brief became an inquiry for personal-brand photography. It includes a fictional studio and inbox, one person, a specified date, outdoor location, original purpose and notes, two ordered portfolio favorites, and two original PNG references (1200×800 and 800×1200). Original previews expose filenames, dimensions and download entries. ArrowRight changes the reference image; Escape returns focus to the originating preview control.

## Full native transfer and complete comparisons

An independent browser context began with cookies=[] and origins=[]. Each app was observed in its empty/sample state before native import. All three full native files were imported through their interfaces, exported again, compared recursively across every field, then edited/saved/reloaded. No fields were removed or normalized.

- MANRI before versus restored: the entire parsed object is equal, including saved/updated timestamps and complete media metadata/payloads.
- Stillwork before versus restored: one difference, $.exportedAt, from 2026-12-07T13:31:28.429Z to 2026-12-07T13:32:52.075Z.
- 頁邊 before versus restored: one difference, $.exportedAt, from 2026-12-07T13:32:22.194Z to 2026-12-07T13:32:52.592Z.
- Five media payload occurrences were fully decoded and compared directly with their original files: Stillwork's attachment; the bookshop catalog and reservation cover snapshot; both MANRI references. Every byte matches. All restored media metadata is also equal.

The next restored edits were the café's gluten-free-label note, the bookshop price/salon note and MANRI's reflector requirement. Each survived save/reload. Original inputs, before/restored/edited exports and complete difference files are retained.

## Viewport, keyboard and enlargement

Screenshots at 320×568 and 360×480 were personally inspected. Edits/save/reload succeeded at the short-phone size in all three apps. Bookshop's editing dialog keeps Save at the bottom; Stillwork switches to a single document pane; MANRI retains the top save action and supports a full original-image preview.

The text-only test captured computed font sizes before writes, then assigned every DOM descendant exactly twice its own computed size: 211/211 Stillwork nodes, 335/335 bookshop nodes and 470/470 MANRI nodes. The resulting screenshots were inspected and edits/save/reload passed.

Browser zoom used a private Xvfb display and native X11 Ctrl+0 followed by five Ctrl+plus inputs. Each app changed from innerWidth 1440 / DPR 1 to innerWidth 720 / DPR 2; outerWidth stayed 1440 and outerHeight 900. Each completed edit/save/reload at that native zoom. The first Playwright page screenshots clipped the backing surface. Resizing the owned native window triggered a repaint; full native-window captures were then personally inspected. Use *-native200-full-window.jpg for visual assessment. chrome200-native-desktop.jpg retains the explicit 200% browser indicator and the initial capture defect.

Stillwork's cold form has a verified focus-order mismatch. Tab visits Save, then Name and Email at y≈803, then Subject at y=152 and Message at y≈248. The visual order is Subject, Message, Name, Email. MANRI's six-character typed suffix required six Ctrl+Z presses; the analogous suffix in Stillwork and bookshop required one. All text remained recoverable.

## Offline ZIP and whole-browser restart

The original bookshop ZIP was copied unchanged, extracted privately, and opened via file:// in an independent context that was offline before its first navigation. The catalog rendered; full native import succeeded; the next export differed only in $.exportedAt. Changing the authored book's price to 435 survived save/reload while navigator.onLine stayed false.

For all three live inputs, service workers were activated and data saved. The entire owned Chrome process tree (12 processes) was closed; every recorded PID was gone. A new browser using the same owned profile started with only about:blank. It was set offline before its first product navigation. All three apps opened, retained original work/media and completed another local edit/save/reload.

Whole-object exports immediately before and after that restart again differ only by $.exportedAt for Stillwork and bookshop; MANRI is fully equal. The offline edits (café note, book price 433, photography briefing note) are visible in screenshots and observations.

## Findings

- **S-01, P2 — keyboard order:** align the cold conversation's DOM sequence with its visual field order. Evidence: observations.jsonl, stillwork-cold-keyboard-order; stillwork-first.jpg.
- **S-02, P3 — visual finish:** the transfer popover's gray native-looking buttons are less integrated than the surrounding workspace; the initial empty message field consumes most of the canvas. Evidence: stillwork-authored-linked.jpg and stillwork-first.jpg.
- **M-01, P2 — undo grouping:** preserve browser typing groups or group adjacent typing in application history, so a short phrase takes one undo. The complete six-step sequence remains in the driver output.

No P0 or P1 failure was observed in these core journeys. All daily continuity gates pass. The world-class labels apply to the operated inputs and registered workload. Skill capability and novice outcome claims are considered only after this seal.

## Evidence and retained attempts

Durable evidence: evidence/v08/ordinary-cold-197/. It contains sealed-ui-scores.json, first-impressions.json, original-media/, native exports, complete difference files, observations.jsonl, driver-events.jsonl, driver-failures.log and screenshots.

Read-only byte copies of input entries and loaded script/style dependencies are in .artifacts/ordinary-cold-197/input-snapshot/. input-provenance.json enumerates 26 files totaling 1,384,744 bytes. No hashes, checksums or fingerprints were generated.

Early selector mistakes encountered hidden duplicates or accessible names that differed from visible text. A premature follow-up created a duplicate note; it was retained and edited into the supplier confirmation through the UI. Initial native-zoom captures remain beside corrected full-window captures. An oversized write_stdin request to save this seal was rejected by input validation, then saved with dedicated write_file. These harness errors are retained and separated from product findings.
