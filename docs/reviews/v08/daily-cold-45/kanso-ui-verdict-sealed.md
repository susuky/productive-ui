# Kanso — independent UI verdict sealed

Seal: 2026-12-06, after the performed UI journeys and before reading Productive UI or any of the nine external skill repositories. This score will not change after the skill/source assessment.

## Decision

**86/100. I would use Kanso every day for personal writing, retrieval and linked research notes. The performed journeys do not reach world-class UI/UX.** The strongest result is complete continuity: the application preserved long authored content, native hierarchy, explicit relationships and canvas objects through offline use, entire-browser restart, native export, import into a separately empty workspace, and another entire-browser restart. The remaining gap is concentrated in editing polish, the reading comfort of native canvas text, and the enlarged desktop navigation.

| Fixed rubric dimension | Score | Evidence and deduction |
|---|---:|---|
| Main task completion and efficiency | 18/20 | Notes, child pages, explicit relationships, canvas, content search and migration all completed. Child-page creation was found on the sidebar context menu/hover action; the tab menu, note menu, board menu and settings divide related actions across several locations. This costs exploration when moving from ordinary writing to structuring/export. |
| Data confidence and continuity | 20/20 | All fields of all four exported notes and both explicit link records were identical after native ZIP import and restart. Parent IDs, note IDs, full content, native object IDs, bound text and relationships survived. Offline read and writing survived restart. Full payloads and complete field differences are retained. |
| Editing and direct interaction | 12/15 | Actual mouse selection and keyboard replacement succeeded. Initial full copy was exact. Rich copy/paste into a genuinely empty note inserted three leading newline characters, reproduced with the blank DOM and caret at offset 0 captured. Later rich copy serialized line breaks and links as Markdown; a filename fragment had become an automatic https link. Long native sticky text defaults to a narrow, centred reading column that needs deliberate layout adjustment. |
| Responsive layout and accessibility | 13/15 | Normal 390×844, 390×480 and 320×640 notes are comfortable and single-pane. Actual touch events moved a native card and updated its bound arrow; pinch zoom changed 37% to 99%. Measured 2× note text and newly created relation panel remained usable. At 1440×1000 with actual doubled text, the narrow sidebar stacks the primary action into individual characters and truncates several workspace items. |
| Visual design and reading comfort | 15/20 | Calm green identity, coherent controls and a well-proportioned long-form text column. It is credible and pleasant. The sidebar has many equal-weight destinations, the enlarged primary action is visually awkward, and long canvas cards have weak typographic hierarchy and centred paragraphs. The native board's reading quality is markedly lower than the note page. |
| Learnability and feedback | 8/10 | Saved/offline/error states were clear, mobile navigation was readily understood, and search returned the exact matched block. Scope of the different overflow menus takes learning; canvas long-text layout and linked-card behavior demand more deliberate exploration. |
| **Total** | **86/100** | **Daily use: yes for the tested writing/retrieval workflow. World-class: no.** |

## First impression preserved

The pre-task first-look judgement remains **7.7/10**, recorded in `kanso-first-impression-sealed.md`. The native first screenshot showed a calm, orderly but fairly generic work application. The later 86/100 includes strong task and continuity evidence; it does not rewrite the initial aesthetic reaction.

## Authored work and complete lineage

The immutable author input is `evidence/v08/daily-cold-45/kanso-author-input-complete.json` (17,194 bytes). It contains the full multilingual main note, interview child page, four full native-canvas card texts, the original selected phrase and the intended replacement. The main note entered as 5,675 characters and became 5,678 after the actual selection edit. The child body contains 1,341 characters. The four native card original texts, including their authored headings, contain 438, 381, 201 and 373 characters.

The main note was written by actual clipboard paste into the visible editor. I used a mouse drag across the exact Chinese phrase, checked the browser selection, and typed the replacement. The entire resulting text equalled the expected author text. Ctrl+A/Ctrl+C then returned the complete 5,678-character text exactly. A subsequent actual paste into another native note preserved all text but inserted three newline characters at the start. The first result is retained in `kanso-copy-paste-complete.json` and `kanso-copy-paste-differences-complete.json`.

The later repeat captured the source editor HTML, both plain-text and HTML clipboard representations, destination empty HTML, and destination selection. Before paste the destination had one empty BlockNote paragraph with one trailing break; selection anchor/focus offset was 0. The repeat again added three initial newline characters. It also rendered copied Markdown link/line-break syntax back to rich content. These complete representations are in `kanso-copy-repeat-empty-position-complete.json`. The first destination-empty DOM was not captured; the repeat is explicitly a later observation.

The child page was created with the native sidebar “新增子頁面” action. An explicit “支持” relationship from the child to the parent was created with the complete label “重複互動支持路徑記憶｜Supports route-memory hypothesis”. The parent also received the native child-page block reference. The canvas was created through the native board UI: four text-bearing sticky rectangles, two drawn arrows, and a linked native main-note card. All text was entered in the actual Excalidraw textarea and checked in the native export's complete `originalText` fields. One arrow has an actual bound endpoint; the second remains a drawn unbound arrow. Manual arrangement included an accidental rotation, then native undo; those first results remain in the screenshots and command log. The incomplete aesthetic arrangement of my authored board is not scored as an application layout defect.

## Offline, restart, search and migration

The offline-download UI was used for the entire workspace. At the captured status it was still processing 254/778 resources; the already visited note nevertheless reloaded offline with every character unchanged. I appended the full multilingual offline paragraph, restored connectivity, observed “已儲存”, closed the entire persistent Chromium context/browser, reopened the same profile, and read the full main/child bodies. Both matched exactly.

The original workspace used port 21850 with its own data directory. A second launcher used port 21852 and a separate empty data directory/profile. The blank zero-note view is saved as `kanso-31-import-empty-workspace.png`. The original app's native “匯出工作空間” ZIP was selected through the new workspace's native “匯入檔案” input. I closed and reopened the entire imported browser, opened the three text notes and native canvas, then exported the imported workspace again.

Complete recursive comparison produced exactly two workspace JSON differences: `exported_at` and `sourceOrigins[0]` (the new origin). All four note objects and both link objects were completely identical. The native `.excalidraw` export differed only in its source URL. All native element fields, IDs, text, geometry and bindings were equal at the migration checkpoint. Complete JSON payloads, native exports and complete diffs are retained; no hashes or keyword sampling were used.

The main original body remains an exact contiguous prefix of the saved/imported body. Its only subsequent addition is the authored offline paragraph and native child-page label. `kanso-complete-author-save-copy-export-import-lineage.json` retains the whole author/save/copy/export/import lineage, every field and every actual difference. Content search for “雨聲讓街角” returned the main note at the precise block URL. An initial strict whole-URL comparison was false because the search result correctly added `&block=...`; the note ID and entire returned body matched.

## Mobile and measured 2× text

Native rendered views were inspected at 1440×1000, 390×844, 390×480 and 320×640. Touch operations used actual browser CDP touch events with `navigator.maxTouchPoints=5`; this is a browser viewport/touch-emulation session, not a physical handset. Dragging the native card changed the complete exported rectangle/text coordinates and also changed its connected arrow geometry. A two-finger pinch changed native zoom from 37% to 99%.

The existing `skills/productive-ui/scripts/text-enlargement.mjs` helper was the only Productive UI file read before this seal. It captured every original computed HTMLElement font and line-height together, then applied actual 2× values. On phone, the note title measured 22px/29.7px → 44px/59.4px; note content measured 17px/29.75px → 34px/59.5px. The initial pass measured 661 elements with zero font/numeric-line-height mismatches. Opening the relation panel created 75 new elements; that incomplete first observation is retained. Restoring and reapplying the helper then measured all 736 elements with zero mismatches. Short-phone and desktop passes also completed with full computed measurements retained.

At short-phone 2×, the canvas menu could be opened, scrolled and used to download the native file. Canvas glyphs are drawn objects, not HTMLElement text: their native fontSize/lineHeight fields are recorded separately and their practical enlargement was tested with native pinch zoom. The DOM text-helper result is not presented as proof that canvas glyph font sizes doubled.

## Evidence boundaries and retained failures

Every actual command and first result is in `commands.jsonl` and `results.jsonl`. These include selector mistakes, an accidental card rotation, a native-select option clicked as if it were an ordinary button, modal interception, and runtime/tool failures. Those operator/environment failures are preserved and separated from product deductions.

The first non-TTY worker exited after its input; its runtime then refused connections and the app accurately showed a save failure. The owned runtime was restarted in a persistent TTY worker. A later import runtime's first navigation preceded server readiness, then succeeded against the same running process. Two tool reads timed out at the tunnel. No unknown mutation was resent. The browser used bundled Chromium **159.0.8154.6**. No frontend source or prior review was read.

Performed scope includes writing, real selection/edit/copy/paste, native child hierarchy, a manual relationship, native canvas text/objects, mobile touch movement and pinch, offline note read/write, full browser restarts, content search, native export/import, complete data comparison, and actual text enlargement including rerender. Collaboration, large attachment collections, real hardware keyboards/virtual-keyboard viewport effects, screen-reader use and production account sync were not operated in this review.
