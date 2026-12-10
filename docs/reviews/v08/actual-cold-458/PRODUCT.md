# Kanso 443 — independent product review 458

## Verdict

**I would choose Kanso for daily notes. Overall: 8.7/10. I would not yet call the UI/UX world-class.**

The product sustained an ordinary, substantive writing session and a complete native handoff. Its strongest quality is continuity: the calm reading surface survives full-text editing, native structure, narrow writing, browser zoom, reload and transfer into a fresh recipient. The remaining design gap is action discovery and the amount of useful text shown on the narrowest reading screen.

My first visual response was **8.3/10**, sealed in `FIRST-RESPONSE.md` and `FIRST-RESPONSE.json` before operation. That first response remains unchanged. This product judgment is sealed before source association work. I have read no other review, author result, author benchmark or revision rationale, and have not inspected the application implementation.

## What I used to judge it

The criteria were fixed in the first response: effort from intent to action; reading and writing comfort; visual judgment; ordinary work continuity; and native ownership and handoff.

| Criterion | Score / 10 | Concrete assessment |
|---|---:|---|
| Effort from intent to action | 8.2 | New-note creation and body-content search were direct. Checklist formatting required recognising the format menu; document organisation is in a long utility menu. |
| Reading and writing comfort | 8.8 | Stable text column, strong section headings, readable Chinese body text and reliable focus through long editing. |
| Visual judgment | 8.3 | Restrained cream/green palette and serif titles give a coherent identity. Icon-heavy chrome and roomy narrow reading leave further refinement available. |
| Ordinary work continuity | 9.0 | Whole-document correction, undo/redo, section conversion, checklist states, moving, reload and content-based return all preserved the intended work. |
| Native ownership and handoff | 9.5 | Complete original records, version payloads, media and pending capture survived. A genuinely empty recipient resumed and extended the work. |

The overall score is my product judgment. The strongest evidence for daily use is the combination of a readable surface and dependable continuation.

## Ordinary work performed

I imported the current complete candidate, then created **雨天工作坊｜轉場與輪值交接 458**, native note `fe7bfc12-0979-4e62-93d4-4c2f1472760d`.

I wrote a 677-character Chinese draft about rainy-day workshop arrival, volunteer rotation, room changes and closing responsibilities. I selected its complete body and replaced it with a 929-character revision: opening time, desk direction, queue handling, chair allocation, closing time and the handoff standard all changed. The toolbar's Undo restored the complete initial text; Redo restored the complete revision. The complete observed strings are retained in [16-undo-redo-whole-values.json](../../../../evidence/v08/actual-cold-458/16-undo-redo-whole-values.json).

I then separated and formatted seven native headings, added three native checklist items, completed the first item, moved the note from the inbox to 十二月工作坊, and reloaded. Title, whole body, headings and checklist states were identical after reload. These were actual editor and document controls. See [18-native-section-heading.png](../../../../evidence/v08/actual-cold-458/18-native-section-heading.png), [22-native-handoff-tasks.png](../../../../evidence/v08/actual-cold-458/22-native-handoff-tasks.png) and [27-reload-whole-values.json](../../../../evidence/v08/actual-cold-458/27-reload-whole-values.json).

After adding further practical guidance while zoomed and while narrow, I returned to the overview and searched for **交班口述**, a phrase added to the body. Kanso returned the correct note with the relevant body excerpt. Reopening it retained the entire 1,073-character author text. See [33-search-new-content.png](../../../../evidence/v08/actual-cold-458/33-search-new-content.png) and [34-author-final-ui.json](../../../../evidence/v08/actual-cold-458/34-author-final-ui.json).

The receiving workspace added **下午接班紀錄** as an eighth native heading, recorded the new chair placement and the next observation, and completed the second checklist item. Its whole rendered body reached 1,165 characters. Reload retained this continuation exactly, including checklist states. See [49-recipient-resumed-continuation.png](../../../../evidence/v08/actual-cold-458/49-recipient-resumed-continuation.png) and [49-recipient-continuation-values.json](../../../../evidence/v08/actual-cold-458/49-recipient-continuation-values.json).

## Narrow writing and actual browser zoom

Chrome's own zoom shortcuts changed the browser from 100% to **200%**. The native browser bubble shows 200%; the observed CSS viewport changed from 1440×900 at DPR 1 to 720×450 at DPR 2. The same browser window remained 1448×985 externally. I typed a new complete paragraph at that zoom. The caret remained within the visible working area and the document had no horizontal overflow. See [28-native-browser-200-percent.png](../../../../evidence/v08/actual-cold-458/28-native-browser-200-percent.png), [28-browser-zoom-observation.json](../../../../evidence/v08/actual-cold-458/28-browser-zoom-observation.json) and [29-writing-at-browser-200-percent.png](../../../../evidence/v08/actual-cold-458/29-writing-at-browser-200-percent.png).

I reset Chrome to 100%, resized to a **320×568 CSS viewport**, and typed the next paragraph in two parts. The intermediate frame retains active text focus during the unfinished sentence. The observed caret bottom was 487.23px within the 568px viewport; document width and client width were both 320px. The completed sentence remained visible and persisted. See [30-320px-mid-typing.png](../../../../evidence/v08/actual-cold-458/30-320px-mid-typing.png) and [31-narrow-writing-observation.json](../../../../evidence/v08/actual-cold-458/31-narrow-writing-observation.json).

This operation changed my impression of the narrow layout for the better. Entering the editor reveals a compact formatting row and removes the bottom navigation, giving the text more usable height. The first static reading frames had not exposed that useful transition.

## Complete native handoff

All exports used **Settings → 匯出工作空間**. For each export I completed the same observed native Save dialog. The recipient started with a separate empty state and browser context, then imported through the ordinary Settings file chooser. Four complete native branches are retained:

| Branch | Notes | Versions | Attachments | Complete pending capture |
|---|---:|---:|---:|---:|
| Original candidate (private input) | 38 | 148 | 25 | 1, including its file |
| My completed author work (private input) | 39 | 153 | 25 | 1, including its file |
| Recipient immediately after import (private input) | 39 | 153 | 25 | 1, including its file |
| Recipient after further work (private input) | 39 | 154 | 25 | 1, including its file |

The existing native comparator compared stable record identities, complete field values and direct file bytes. The complete reports retain the values involved.

- **All 38 original note records remained unchanged.**
- **All 148 original version payloads remained present and byte-identical.**
- **All 25 original attachment files and the pending capture's file remained byte-identical: 26 of 26.**
- Original workspaces, notebooks, links, aliases, capture draft records and other original collections remained preserved.
- Attachment storage paths changed on import; their stable identities and bytes remained the same. Source origin and export time followed the new runtime.
- My added work is one new note, two aliases and six additional versions by the final branch.
- Relative to the author branch, the continued recipient changed only my note's `content`, `list_updated_at` and `updated_at`, and added one version. Its original 153 version payloads stayed byte-identical.

See [39-input-to-author-native.json](../../../../evidence/v08/actual-cold-458/39-input-to-author-native.json), [47-author-to-recipient-imported-native.json](../../../../evidence/v08/actual-cold-458/47-author-to-recipient-imported-native.json), [56-input-to-recipient-continued-native.json](../../../../evidence/v08/actual-cold-458/56-input-to-recipient-continued-native.json) and [58-recipient-imported-to-continued-native.json](../../../../evidence/v08/actual-cold-458/58-recipient-imported-to-continued-native.json).

The recipient also exposed the complete original pending capture in the ordinary capture dialog, including `original-unsaved-draft-attachment.txt`. I opened and closed it without editing or saving the draft. Its full native record remained unchanged. The settled visual is [55-preserved-pending-capture-settled.png](../../../../evidence/v08/actual-cold-458/55-preserved-pending-capture-settled.png).

## Why I would use it, and where the world-class gap remains

The product makes long Chinese working notes feel composed. The reading width, line rhythm and hierarchy support sustained work. The body search finds an idea using the words written in the note, then displays the relevant excerpt. The responsive editing transition protects vertical space precisely when I begin typing. Complete transfer preserves useful history and unfinished material, so the recipient can continue the same work naturally.

My stricter world-class bar asks for more immediate action discovery and tighter handling of scarce reading space. The upper document bar uses many similarly sized symbols; the document menu contains a long sequence of actions. Checklist formatting lives under the format affordance, while the neighbouring Insert action presents file/media choices. These paths are workable, but their classification takes learning. The visible menu is retained in [24-native-document-actions.png](../../../../evidence/v08/actual-cold-458/24-native-document-actions.png); the format options are in [21-native-format-options.png](../../../../evidence/v08/actual-cold-458/21-native-format-options.png).

At 320px, the generous paragraph rhythm and block gutter consume a substantial part of the reading width and first screen. I would try a smaller persistent gutter with block controls concentrated in the existing focused toolbar, and a slightly tighter reading rhythm at this width. That refinement should preserve the comfortable body size and the successful editing transition.

The useful next improvement is therefore a reduction in discovery effort and narrow reading cost. The completed writing and native-transfer flow is already strong.

## Concrete locations for the two design deductions

These locations were added after the score was sealed. The judgment and scores above are unchanged.

### 1. Discovering a checklist and organising a note

My actual sequence was: place the caret at the end of the working note, open the upper editor's **Insert (插入)** control, inspect the file/media menu, close it with Escape, then open **More format (更多格式)** and choose **Checklist (待辦清單)**. The neighbouring controls divide actions by implementation category, so the first choice did not reveal the list I wanted to create. The relevant pixels are the open upper-toolbar menus in [20-native-insert-menu.png](../../../../evidence/v08/actual-cold-458/20-native-insert-menu.png) and [21-native-format-options.png](../../../../evidence/v08/actual-cold-458/21-native-format-options.png). [22-native-handoff-tasks.png](../../../../evidence/v08/actual-cold-458/22-native-handoff-tasks.png) shows the resulting three native tasks.

For the related document-organisation cost, the route was **document actions → Move to (移動到) → 十二月工作坊**. [24-native-document-actions.png](../../../../evidence/v08/actual-cold-458/24-native-document-actions.png) shows the long action menu; [25-move-destination-picker.png](../../../../evidence/v08/actual-cold-458/25-move-destination-picker.png) shows the destination step. A focused refinement would improve the grouping and recognisability of these existing controls. The successful compact editor toolbar should remain the place for the action rather than creating another persistent row.

### 2. Reading density at 320px

The reproducible route is **overview → search 工作版 → 河岸修繕工作坊｜十二月計畫 · 工作版 → 320×568 viewport → top of the document**. I reopened the unchanged existing structured copy in the recipient solely to locate the already-sealed visual deduction. The current frame is [63-structured-reading-density-320.png](../../../../evidence/v08/actual-cold-458/63-structured-reading-density-320.png); [63-reading-density-measurement.json](../../../../evidence/v08/actual-cold-458/63-reading-density-measurement.json) retains the rectangles and computed text metrics.

The title starts at **x16, y69** and is **281×58.78px**. The body begins at **x40** with a **257px column**, leaving a **24px extra block gutter** relative to the title. Chinese body text is **17px** with **29.75px line height**. The first section heading, 場地觀察, begins at **y422.97**, occupies **53.92px**, and its first paragraph begins at **y476.89**. The bottom navigation begins at **y514**, leaving roughly **37px** of that paragraph before navigation. This is a visible cost in the amount of useful content a reader can scan on the first screen.

The target is the persistent reading gutter and block rhythm at this width. The existing 17px text remains comfortable; active editing already reclaims bottom-navigation space successfully, as [30-320px-mid-typing.png](../../../../evidence/v08/actual-cold-458/30-320px-mid-typing.png) demonstrates. A narrower reading gutter and modestly tighter paragraph/heading spacing would expose more of the first substantive section without adding labels or chrome.

## First attempts and provenance

The first-attempt record is `FIRST-FAILURES.md`. It retains failed task addressing, the rejected absolute working-directory argument, two native import-picker attempts with no observed import, a background locator intercepted by the move dialog, a partially entered Save name, an early comparator read during export completion, and one transitional capture frame. Each recovery is associated with its original evidence. The confirmed editing and data-preservation outcomes above come from the completed workflow.

All execution belonged to one review controller on X458 and allocated ports 30180–30199. Application source and build were the current candidate named by the neutral entry. The formal training-atlas and kanso applications were untouched. Precise runtime, source, build, branch and evidence association is recorded in `SOURCE-ASSOCIATION.md` and `SOURCE-ASSOCIATION.json`; closure is recorded in `controller-close.json` once the owned controller is drained.
