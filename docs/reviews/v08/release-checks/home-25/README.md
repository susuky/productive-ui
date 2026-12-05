# Home 25: complete workspace transfer and readable small-screen work

Home 25 is frozen at the time recorded in [freeze.json](freeze.json). The independent Home 24 review remains [84/100, notes adoption Yes, integrated-workspace adoption No](../../ordinary-cold-23/phase1-verdict.md). A fresh reviewer is operating this candidate; this implementation report assigns no new score.

[Open the product](https://susuky.github.io/productive-ui/) · [Open the workspace](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after)

## What changed

The existing Workspace options menu now exports and imports the complete workspace. The file includes conversations, replies, reply drafts, archived states, note IDs and ordering, saved note baselines, and working drafts. Imported unsaved work remains unsaved; Undo can still return an existing note to its saved baseline. The earlier notes-only format remains available in Document actions and is also accepted by Import backup.

The phone document list uses search and New in its existing working row. The top navigation identifies Documents once. Document-specific commands remain inside the opened document, while complete workspace transfer remains in the existing global menu.

Search matches full titles and full text. An outline appears when the document contains headings and releases its column for plain text. The reply composer expands with the authored content, with native internal scrolling when the viewport is short. A completed import, export or save notice clears as soon as editing resumes; an available Undo and storage-error feedback keep their existing behavior.

The analytics table keeps its date column visible during horizontal scrolling. Its values and actual CSV output are unchanged. Word counts use the browser's language-aware [Intl.Segmenter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter).

## Same original content, before and after

The comparison imports the actual Home 24 reviewer download through the visible import flow. Both versions receive the same complete Chinese note and original two-paragraph reply. The before version runs from a separately retained source tree.

| Observation | Home 24 | Home 25 |
|---|---:|---:|
| Phone note-list start, 390 × 844 | y=103 | y=54 |
| Empty outline column, 1440 × 900 | 160 px | Removed |
| Editing panel width, same desktop view | 975 px | 1,135 px |
| Document reading measure | 940 px | 940 px |
| Original two-paragraph reply height | 54 px; 67 px content | 67 px; all content fits |
| Original three-paragraph Chinese word count | 3 | 132 |
| Date column x after narrow-table horizontal scroll | −29 px | 14 px |
| Date column x after the same scroll with doubled text | −284 px | 14 px |

The wider editing panel retains the bounded reading measure. It removes an empty supporting pane and centers the document.

[Original paired observations](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/matched-comparison.json) · [Final candidate comparison](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/matched-comparison-final-after.json) · [Table geometry and actual CSV comparison](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/analytics-date-comparison.json)

### Phone list

| Before | After |
|---|---|
| ![Home 24 phone list](../../../../../evidence/v08/home-25-followup/before-list-390x844.png) | ![Home 25 phone list](../../../../../evidence/v08/home-25-followup/after-final-list-390x844.png) |

### The same document

| Before | After |
|---|---|
| ![Home 24 document](../../../../../evidence/v08/home-25-followup/before-document-1440x900.png) | ![Home 25 document](../../../../../evidence/v08/home-25-followup/after-final-document-1440x900.png) |

## Actual portable-workspace test

The operated workflow sends the original reply, archives its conversation, keeps another conversation's unsent draft, edits a saved note without Save, and creates another unsaved note. The actual whole-workspace download is imported into a new empty browser context.

Every workspace field in the first and second actual downloads compares equal. The archived conversation retains the complete reply. The second conversation retains its complete draft. Both unsaved notes retain their IDs and full text, and their pending state survives reload. Undo on the existing note restores its full saved baseline. The new note can be edited, reloaded, saved and downloaded while offline.

Canceling an import preserves an already authored draft. Importing the earlier notes-only backup leaves inbox work unchanged. Its actual second notes export compares equal to its original notes export.

[Complete result and original inputs](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/workspace-backup-results.json) · [Actual whole-workspace download](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/workspace-original-download.json) · [Fresh-context download](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/workspace-fresh-context-download.json) · [Actual offline download](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/workspace-offline-download.json)

## Final browser verification

Five viewports were operated at normal and doubled text: 1440 × 900, 1024 × 768, 390 × 844, 320 × 568 and 390 × 420.

All ten cases completed full-body search, complete long-note entry, Save, reload, actual workspace export and complete reply sending. Original conversation records and the neighboring unsaved note remain unchanged through the note export. The final screenshots verify that the previous completed-operation notice is absent while the last line is being entered.

The final enlarged cases contain 25 current-node typography audits. They snapshot every HTMLElement including HTML root, apply exactly twice each original computed font size and numeric line height, and inspect the resulting values. Re-rendered views are measured again. All 25 have zero numeric discrepancies, with browser page scale 1.

The existing browser gate also passes all 21 outcomes, including storage-failure feedback, Save across multiple drafts, archive and Undo, mobile navigation, keyboard editing, analytics values/CSV, the embedded product and application-console errors.

[Ten final operated cases and native downloads](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/five-viewport-final-results.json) · [Existing 21-outcome gate](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/existing-demo-gate-final.log) · [Heading removal and actual Undo](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/outline-content-states.json)

| Short screen, doubled text | Complete reply, doubled text |
|---|---|
| ![Last note line and Save](../../../../../evidence/v08/home-25-followup/matrix-final-390x420-2x-last-input.png) | ![Last reply line and Send](../../../../../evidence/v08/home-25-followup/matrix-final-390x420-2x-reply-last-input.png) |

## Preserved failed probe and subsequent refinement

The first immediate comparison after the import dialog closed ran before its close handler had presented “Workspace imported.” The subsequent observation and actual native re-export contain the exact complete workspace. The original test, failed assertion and continuation are retained; later matrix tests wait for the visible completed-import state.

The first short-screen screenshots exposed a completed import/export notice over the last input line. Those images remain alongside the source before the notice change. The final source clears completed notices on new input and preserves Undo/error feedback; the complete ten-case matrix and 21-outcome gate were run again after that change.

The initial phone list also showed two adjacent overflow menus. The final list retains the existing global workspace menu and the search/New row; document actions remain with the open document. The short workspace menu scrolls within the viewport.

[Original failed assertion](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/import-initial-probe-failure.log) · [Original import observation](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/import-first-observation.json) · [Original short-input image](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/matrix-390x420-2x-last-input.png) · [Source before the notice refinement](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-25-followup/demo-before-input-notice-refinement.js) · [Final source snapshots](https://github.com/susuky/productive-ui/tree/main/evidence/v08/home-25-followup/source-after)
