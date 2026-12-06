# Kanso cold review 92 — Phase 1 frozen

**Score: 97/100. World-class gate: passed. Daily-use willingness: yes. First-time non-designer success: yes for the observed note-workspace tasks.**

Frozen at: 2026-12-06T17:25:58.400623+00:00  
Reviewer task: `ac4bf360ee9b4631ab14572be2395e31`  
Reviewed artifact: `/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-89/dist-integrated-actual`

The [preregistered rubric](preregistration.md) was written before opening the application. This score is based on the rendered application and native interactions. Productive UI instructions, README files, implementation, prior reviews, competitor material and other reviewers' reports were not read before this freeze. The reviewed build was not modified.

## Judgment

The first view feels composed and ready for daily work: a restrained green primary action, clear navigation, a readable title and an empty state that immediately exposes writing. The populated editor keeps the content dominant. The sidebar, note list, document and compact toolbar form a clear hierarchy without explanation-heavy panels.

I would use this application every day for notes and research. The decisive evidence is the writing loop: a long multilingual note survives insertion in its middle, both keyboard and visible undo/redo, reload, transfer to a fresh workspace and reopening while offline. The mobile editor retains usable writing space and reveals the compact editing toolbar when it is needed.

A first-time user can create a note from the empty state, write, find it by content, tag it, move it, recover it from trash and export/import the workspace through visible controls. The main discoverability cost is notebook placement: creating a notebook from the “筆記本” heading defaults to nesting it under “收件匣”, while the separate notebook heading remains empty. That is the largest deduction.

The preregistered world-class threshold was **at least 92 overall, at least 80% in every category, and no blocking core writing, preservation, recovery or accessible-operation failure**. The measured result meets those conditions. Two visible issues account for the three deducted points.

![First view at 1440×960](screenshots/first-desktop.png)

## Frozen score

| Category | Score | Basis |
|---|---:|---|
| First-view visual craft, typography and spatial hierarchy | 15/15 | Calm, consistent first view; clear primary action; readable mixed-language content; useful separation of navigation and writing. |
| Information architecture and novice discoverability | 13/15 | Core tasks were discoverable. Creating from the notebook heading produces an unexpected Inbox hierarchy, described in finding 1. |
| Writing, editing and navigation fluency | 20/20 | Native paste and middle insertion, keyboard and visible undo/redo, long content, notebook transitions, tabs and imported internal-link navigation succeeded. |
| Daily task efficiency and feedback | 10/10 | Search, tag filtering, save state, trash recovery and contextual editing controls supported the observed daily loop. |
| Responsive composition and touch | 10/10 | All four requested sizes operated successfully; menus used reachable internal scrolling; mobile undo/redo controls were 44×44. |
| Text enlargement and keyboard accessibility | 9/10 | Qualified true 2× measurement and control operation passed; the desktop header title is visibly cropped at the top, described in finding 2. |
| Durable saving and full native transfer | 12/12 | Save/reload and native ZIP transfer preserved the complete exported fixture, with only expected export time/origin changes. |
| Offline continuity and production resilience | 8/8 | New-browser offline first navigation, editing, reload, another whole-browser restart and reconnection all preserved the text. |
| **Total** | **97/100** | **World-class threshold passed; no blocking failure.** |

## Deductions and exact reproduction

### 1. Notebook creation produces an unexpected sidebar grouping — minus 2 IA points

**Viewport/state:** 1440×960, normal text, a workspace created from empty.

**Action:** Click the plus beside “筆記本”, name a notebook and keep the offered location “收件匣”. Repeat for a second notebook. Move a note into each.

**Observed result:** “田野研究” and “閱讀與參考” appear beneath the Inbox tree. The separate “筆記本” heading remains empty below them. The breadcrumb also reads “收件匣 / 閱讀與參考”.

**User consequence:** The entry point suggests that the new item will appear in the Notebook section. A novice must reinterpret two headings to understand where the notebook went. The data and navigation work; the hierarchy adds avoidable learning effort.

**Improvement:** Make the default destination from that plus button match its visible section, or place the resulting hierarchy in the section named by the entry point.

**Evidence:** [Notebook placement screenshot](screenshots/notebook-placement.png), raw `11-second-note-moved.png` and `interaction-log.jsonl`.

![Created notebooks under Inbox while Notebook remains empty](screenshots/notebook-placement.png)

### 2. Desktop header title is vertically cropped at true 2× text — minus 1 accessibility point

**Viewport/state:** 1440×960, long note, every non-root Element at twice its original computed font size and numeric line height; root 16px, zoom 1, native appearance unchanged.

**Action:** Open “臺南街區田野｜完整多語長文” and apply the preregistered enlargement to the complete current DOM.

**Observed result:** The title line in the compact top header extends above the visible header edge. Its upper glyphs are cropped. The main document title below remains readable and the header controls remain operable.

**User consequence:** At enlarged text, the persistent title context loses legibility. This costs one point because the document title and navigation still provide usable context.

**Improvement:** Give the enlarged title/breadcrumb stack sufficient height or change its layout so the glyphs stay inside the header.

**Evidence:** [Desktop true 2× screenshot](screenshots/desktop-2x.png), raw `css-matrix-1440x960-2x-editor.png` and its associated text-doubling record.

![Desktop true 2× text with cropped top-header title](screenshots/desktop-2x.png)

## Native writing and daily work

The fixture was created through visible application controls in a fresh runtime with seeding disabled. It contained six notes, two user-created notebooks plus Inbox, three tags and a relative internal note link. The long note included Traditional Chinese, English, Japanese, Arabic, accented French, emoji, URLs and 26 numbered observations.

Native clipboard paste produced a 6,051-character editor value. A keyboard insertion of ` MIDDLE92 ` at index 2,765 produced 6,061 characters. Keyboard undo/redo and the visible “復原”/“重做” buttons restored the expected text exactly. The final saved text matched after reload.

The same native editing checks were repeated at 390×844, 320×568 and 390×480. Focusing the editor revealed the compact mobile toolbar; both visible undo and redo were 44×44 and worked. Search found a unique body marker in the long note. An unmatched query produced a clear empty result and clearing action. Tag filtering selected the expected note. A deleted sacrificial note was restored from trash.

A rich internal link was inserted through the link control. After native workspace import into the second runtime, activating that link opened the target note on port 23794 and the target included the saved middle-edit marker.

Primary evidence: `interaction-log.jsonl`, `mobile-native-editing.json`, `imported-link-navigation.json`, `imported-link-navigation-assessment.json`; screenshots `06-native-middle-edit.png`, `14-trash-and-undo.png`, `15-search-body.png`, `16-search-empty.png`, `17-tag-filter.png`.

## Four viewports and true 2× text

| Viewport | Normal text | True 2× text | Practical result |
|---|---|---|---|
| 1440×960 | Passed | Passed with finding 2 | Desktop navigation, editor and menu operations usable. |
| 390×844 | Passed | Passed | Mobile reading/writing and menus usable. |
| 320×568 | Passed | Passed | Narrow screen, deep menu branches, export actions and title expansion usable. |
| 390×480 | Passed | Passed | Short screen, tags/move dialogs, tabs, tab actions and title expansion usable. |

The qualified method captured the computed font size and line height of **all original non-root Elements before applying any changes**, including SVG Elements. A constructed stylesheet was attached through `document.adoptedStyleSheets`. Element paths preserved local-name case. Numeric line heights and font sizes were doubled from the original snapshot; the root remained 16px, zoom remained 1 and each element's native appearance remained unchanged.

The evidence contains **136 qualified enlargement samples**. Every sample had zero font/line-height/appearance mismatches, zero disconnected original Elements and zero newly mounted Elements at the measurement point. The largest sample contained 1,372 Elements, including 762 SVG Elements. Newly opened states were measured from their own normal-text baseline.

Control verification included individual bounds, viewport intersection, center hit testing, scroll ancestors and **actual clicks**. Document scroll width was not used as a substitute for operating controls. Long menus could scroll internally to reveal their lower controls.

The main responsive/menu matrix contains 86 state/action records. It covers the note menu and relevant deep branches for export, organization, display/workspace and working modes. Separate evidence covers the tag/move dialogs at all eight viewport/text combinations, seven tab-action choices, tab navigation/closing, search from a new tab and expansion of the full long title.

The final narrow supplement records **24 actual tag-removal clicks**, with cancellation restoring each removed tag, plus **8 actual move-search clicks and 8 actual move-dialog close clicks**. All completed successfully in normal and true 2× text across all four sizes. No target was accepted solely because its bounding box looked reachable.

On the short mobile screen, expanding the long title exposed the complete title; its client height and scroll height were both 183px. Escape closed the tag popup and restored focus to the note-actions summary. These behaviors passed.

![Tag popup at 390×480 and true 2× text](screenshots/short-tags-2x.png)

Primary evidence: `responsive-css-menu-matrix.json`, `tag-move-popup-matrix.json`, `tag-removal-move-close-supplement.json`, `tab-actions-short-2x.json`, `last-interactions.json`, `qualified-font-summary.json` and the individual `*-text-doubling.json` records.

## Complete native transfer

The first runtime's workspace was exported with the native “匯出工作空間” control. The second runtime was started with a fresh empty data directory and `seed:false`; its empty state was captured before the ZIP was selected through the native file chooser. The imported workspace was then exported again through the same native control.

Every field in the two workspace JSON payloads was compared recursively, including arrays and object keys. The comparison covered **662 leaf values**:

- **660 values were unchanged.**
- `exported_at` changed to the second export time.
- `sourceOrigins[0]` changed from port 23792 to port 23794.
- No archive members were added or missing.
- All **21 document/history/Markdown members** were directly byte-equal.

The compared sections were format, sourceOrigins, version, exported_at, workspaces, notebooks, notes, links, aliases, notionImports, versions, settings, agent, courses, personalTasks, graphDismissals, attachments and htmlAssets. The fixture contained six notes, three notebooks including Inbox, one internal link, twelve aliases and nine versions. Empty fixture sections were compared as exported.

No hashes or checksums were created. The ZIPs and direct field/member comparison remain available in the evidence directory.

Primary evidence: `native-export-one.zip`, `native-export-two.zip`, `native-full-field-comparison.json`; screenshots `20-fresh-runtime-empty.png`, `21-fresh-native-import.png`, `22-native-reexport.png`.

## Whole-browser cold offline

The complete browser was closed after loading the offline test note and recording the active service worker. A new browser opened the same persistent profile with only `about:blank`. Offline mode was set **before its first navigation to the application**.

The note loaded while `navigator.onLine` was false. The UI showed “已存本機”. Native keyboard input appended:

> COLD92 retained after full browser restart.

The text survived an offline reload. The complete browser was closed again. A second new browser again started at `about:blank`, was set offline before first application navigation, and loaded the same edited text. Reconnection and reload preserved it and showed “已同步”.

The three recorded equality checks—offline reload, second whole-browser restart and reconnect—were all true.

![Saved text after the second whole-browser offline restart](screenshots/phone-offline-restart.png)

Primary evidence: `whole-browser-cold-offline.json`; screenshots `cold-offline-first-navigation.png`, `cold-offline-native-edit.png`, `cold-offline-second-browser.png`, `cold-offline-reconnected.png`.

## Evidence qualifications

An initial inline-style enlargement attempt changed editor-observed attributes and caused DOM replacement. Its failed measurements are retained in `legacy-inline-instrumentation-not-qualified.json` and the original logs. They were excluded from product scoring. The constructed-stylesheet method above supplied the qualified measurements.

The imported-link script recorded the correct destination URL, title and saved marker, then its final assertion mistakenly called a stored URL string as a function. The raw error is preserved. `imported-link-navigation-assessment.json` evaluates the already-recorded string fields correctly; it does not manufacture a new interaction.

Locator mistakes during test development are retained in the interaction log. Actual successful follow-up interactions supply the accepted evidence.

## Cleanup and freeze

All owned browsers were closed. The persistent browser profile and both isolated runtime data directories were removed after evidence capture. Ports 23792–23795 no longer accepted connections, and no owned process remained. Root disk use at cleanup was **77.94%**. The two native ZIP exports preserve the original transfer fixture.

The raw evidence is in `evidence/v08/kanso-cold-92/`; scripts are in `.artifacts/kanso-cold-92/`. Selected screenshots are included beside this report. The machine-readable frozen result is [phase1-score.json](phase1-score.json).

**Phase 1 is frozen. The two findings above are the complete scored deduction set. Phase 2 begins only after separate authorization.**
