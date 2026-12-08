# Kanso 308 — sealed independent product verdict

Sealed 2026-12-08 after the completed practical review and cleanup. Reviewer: actual-cold-313. Durable task: 55a3ed2669ac472d9e5bbb4937e3203a.

## Decision

**8.32/10. I would use Kanso daily for ordinary writing, reading and capture. Its UI and UX do not yet meet the world-class threshold. A novice without design training can begin useful work and produce a clean document without configuring its design.**

The writing surface is calm, coherent and comfortable. The practical result supports that first impression: I edited original material, read the full long note and its historical version, retained the unfinished capture, retrieved the original files with the backend stopped, moved the complete workspace into an empty installation, wrote a substantive new execution plan, and moved that actual exported file into another empty installation. The second restoration preserved all new and original business values.

The largest weakness is focus visibility. In the retained long-note keyboard sequence, Ctrl+Home put the caret at the start while the reading pane remained scrolled into the document. This occurred at ordinary size as well as enlarged text. Native Chrome 200% at the narrowest physical viewport also exposed a horizontal scrollbar and a severely constrained toolbar. These are recurring interaction costs, sufficient to reject a world-class verdict.

### Sealed scores

| Dimension | Weight | Final score | Reason |
|---|---:|---:|---|
| Visual composition and reading comfort | 20% | 8.5 | Warm paper, restrained green, strong title, useful reading width, coherent mobile layout. Desktop icon density and weak differentiation among some long-note sections reduce clarity. |
| Novice comprehension and finding things | 20% | 8.1 | New note, folders, search and capture are understandable. Similar titles have notebook/time context. History, relations and export require discovering menus; many desktop actions rely on icons. |
| Daily writing and interaction | 25% | 8.2 | Real keyboard editing, Undo, touch title editing, full reading, history, relations, draft continuation and complete new writing worked. Caret scrolling and overly shortened active-note identity create friction. |
| Durability and portability | 25% | 9.2 | Complete original workspace, cold backend-off access, actual original downloads, two fresh restores, exact business values and original media preservation. |
| Responsive and accessible execution | 10% | 6.5 | Normal 390/320 layouts and menus fit. Actual keyboard caret visibility failed in the retained sequences; native 200% at 320 produced horizontal overflow and a constrained toolbar. |
| **Weighted total** | **100%** | **8.32** | **Daily adoption passes; world-class fails.** |

The [rubric](RUBRIC-SEALED.md) was saved before opening Kanso. Daily adoption requires at least 8.0 and no unresolved lost-work or core-task blocker. World-class requires at least 9.0, every dimension at least 8.5, and no critical daily work/data/access failure. All required business tasks completed. The focus problem remains a substantial usability defect.

The immutable [first impression](FIRST-IMPRESSION-SEALED.md) remains **8.6 desktop, 8.5 at 390, 8.1 at 320, combined 8.5**. It was sealed before source diagnosis, implementation histories or other reviews. No first or final score has been rewritten.

## What a daily user actually experiences

### A document feels like the main object

At 1440×900, the title and prose are the strongest objects. The sidebar gives ordinary destinations and the tools fit into compact strips. At 390×844, the top bar and four bottom destinations leave a coherent reading surface. At 320×568, the title wraps and consumes more of the screen, but ordinary text remains within the viewport. The user does not have to understand layout settings to create a credible document.

The original workspace is substantial enough to expose real navigation: nested notebooks, long notes, three identically titled captures, existing relations, versions, original media and an unfinished capture. Search supplied notebook and time context for the colliding titles. I opened the intended originals and their actual attachments. Offline search used content excerpts instead of the online attachment summary; it remained navigable using the visible excerpt and notebook.

The new seven-paragraph execution plan looked finished immediately after ordinary typing. Its owners, times, quantities, decisions and follow-up were readable without styling work. This is the clearest evidence for supporting a novice without design training. [Restored completed document](../../../../../evidence/v08/actual-cold-313/kanso/40-second-restore-newwork1440.png).

### Writing, correction and unfinished work

I read the original long December plan through its end at 320, then appended this exact original-note change:

> 313 場勘補記：西側通道維持九十公分，報到桌由 Mei 在八點半完成定位。

Keyboard Undo restored the complete pre-edit text exactly. I re-entered the same intended addition and reloaded; it persisted. The rest of the original note stayed intact, including its initial twenty-degree instruction and all paragraphs. [Undo values](../../../../../evidence/v08/actual-cold-313/kanso/08-undo-exact.json), [full original note](../../../../../evidence/v08/actual-cold-313/kanso/07-full-original-note.json), [end at 320](../../../../../evidence/v08/actual-cold-313/kanso/07-long-note-end320.png).

The original pending capture stayed unfinished throughout. Its full multiline text, chosen notebook, empty title/URL and original 86-byte attachment survived. I opened and downloaded it online, after the complete cold restart with the backend stopped, and after the second restore. No Save action converted it into a note. [Original pending values](../../../../../evidence/v08/actual-cold-313/kanso/19-pending-full-value.json), [cold values](../../../../../evidence/v08/actual-cold-313/kanso/27-whole-cold-full-note-draft.json), [final draft and actual file](../../../../../evidence/v08/actual-cold-313/kanso/44-second-restored-pending.json).

The original historical version was read across both pages, covering all 39 blocks, and the difference view showed the original fifteen-to-twenty-degree edit plus my later addition. I did not restore an old version. The original spring plan displayed two outgoing and one incoming relation. [History beginning](../../../../../evidence/v08/actual-cold-313/kanso/20-history-loaded1440.png), [history end](../../../../../evidence/v08/actual-cold-313/kanso/20-history-end1440.png), [difference](../../../../../evidence/v08/actual-cold-313/kanso/20-history-diff1440.png), [relations](../../../../../evidence/v08/actual-cold-313/kanso/21-original-relations.png).

### Specific defects that hold the product below world-class

1. **Ctrl+Home can leave the editing caret off screen.** The measured ordinary desktop/390/320 cases put the caret at y=-803.61/-835/-988.59 respectively. The same issue persisted under both enlargement modes. The DOM selection, actual caret rectangles and screenshots agree that the caret was above the viewport. The action moved the editing position without bringing that position into view. A keyboard user can be editing a location they cannot see. [Measurements](../../../../../evidence/v08/actual-cold-313/kanso/13-text-paint-measurements.json), [ordinary 320 first capture](../../../../../evidence/v08/actual-cold-313/kanso/11-editor-focus-320.png).

2. **Native Chrome 200% at 320 is materially constrained.** Actual inner viewport was 160×284 at DPR 2, with root font still 16px and visual scale 1. The screenshot shows horizontal scrolling and a toolbar with very little room. The caret after Ctrl+Home was y=-976.18. Text can be read by scrolling, but navigation and editing lose comfort. [Native 320](../../../../../evidence/v08/actual-cold-313/kanso/13-native-chrome200-320.png), [actual values](../../../../../evidence/v08/actual-cold-313/kanso/13-native-zoom-narrow-values.json).

3. **The active-note header can become too vague.** The complete new title was “313｜十二月工作坊執行單｜定稿”; the top header displayed only “定稿.” The full document title remained correct. A short header is useful while scrolling, but this shortening discards the identifying portion of the title. [Actual restored frame](../../../../../evidence/v08/actual-cold-313/kanso/40-second-restore-newwork1440.png).

4. **Secondary capabilities require discovery.** The primary note/capture/search paths are clear. The dense desktop icon strips and nested note menu make history, relationships and document export less immediately obvious. A first-time writer can succeed without these tools; a world-class product would make their purpose easier to recognize within the same compact layout.

The normal note action menu is a success. At 1440, 390 and 320 its measured document width matched the viewport. A real CDP touch opened the 320 menu, and keyboard focus was visibly painted on an action within it. The 320 menu scrolled internally. [Menu at 320](../../../../../evidence/v08/actual-cold-313/kanso/17-note-menu-focus-320.png), [focus measurements](../../../../../evidence/v08/actual-cold-313/kanso/17-menu-focus-values.json).

## Required paint and focus coverage

All first captures remain intact. The first paint controller later stalled during the native Chrome phase, so a second set with “measured” names recorded metrics without replacing the original images.

| Mode | Actual state | Viewports captured |
|---|---|---|
| Ordinary | root 16px, body 14px, editor 17px, DPR 1 | 1440×900, 390×844, 320×568 |
| Fixed-root text 200% | root 16px, body 28px, editor 34px, DPR 1 | 1440×900, 390×844, 320×568 |
| Root + text + spacing 200% | root 32px, body 28px, editor 34px; line-height 1.5, letter spacing .12em, word spacing .16em, paragraph spacing 2em | 1440×900, 390×844, 320×568 |
| Native Chrome appearance zoom 200% | DPR 2, root 16px, visual scale 1; actual inner sizes 720×450, 195×422, 160×284 | Physical 1440×900, 390×844, 320×568 |

The normal and enlarged-text document widths stayed within the requested widths. Focus visibility still failed in the recorded Ctrl+Home sequence. The native zoom setting was changed through Chrome’s appearance setting; it was not CSS zoom or a screenshot resize. [Native desktop measurement](../../../../../evidence/v08/actual-cold-313/kanso/13-native-chrome200-1440-measure.json), [native narrow measurements](../../../../../evidence/v08/actual-cold-313/kanso/13-native-zoom-narrow-values.json).

## Whole Chrome and server cold restart

The UI’s complete-workspace offline download finished and showed **14 notes, 48.2 MB, downloaded**. I closed the entire owned Chrome and stopped the owned backend, then verified the old PIDs were gone and ports 26263, 26264 and 26273 refused connection. [Preparation](../../../../../evidence/v08/actual-cold-313/kanso/23-offline-prep-progress.png), [whole close](../../../../../evidence/v08/actual-cold-313/kanso/26-whole-closed.json).

A new whole Chrome process used the same owned profile and started at about:blank. Viewport was set first, then offline was configured before the first app navigation using the browser context and CDP network controls. The backend stayed stopped during reading and original-file downloads.

Actual recorded values were:

| Observation | Recorded result |
|---|---|
| Initial page | about:blank |
| navigator.onLine before first app navigation | false |
| First app navigation | Loaded from the prepared local state |
| navigator.onLine after navigation | true |
| onLine getter | Native browser getter |
| Same-page request with cache:no-store and Service Worker bypass | TypeError: Failed to fetch |
| Full original long note and intended addition | Readable |
| Entire original pending capture and its attachment | Readable and actual download completed |
| All ten original note attachments | Actual downloads completed, opened, bytes identical |

The post-navigation true value is preserved exactly; this report does not substitute a false value for it. The backend was physically stopped, and the bypassed request failed. [First navigation proof](../../../../../evidence/v08/actual-cold-313/kanso/27-whole-cold-first-navigation.json), [full note and draft](../../../../../evidence/v08/actual-cold-313/kanso/27-whole-cold-full-note-draft.json), [all original-file byte comparisons](../../../../../evidence/v08/actual-cold-313/kanso/29-offline-direct-comparison.json).

The owned backend was then restarted. The app reloaded and a no-store request returned 200. [Recovery](../../../../../evidence/v08/actual-cold-313/kanso/30-server-restart-recovery.json).

## Actual native files, two empty restores and complete values

These are completed browser downloads, each with Browser.downloadProgress state=completed and the actual filePath retained. Each ZIP was opened and its full manifest and original binary entries read.

| Stage | Actual native file | Bytes |
|---|---|---:|
| Export 1, original workspace with the one intended note addition | [kanso-workspace-2026-12-08.zip](../../../../../evidence/v08/actual-cold-313/kanso/downloads/24-native-export-1/kanso-workspace-2026-12-08.zip) | 275,803 |
| Export 2, first empty restore plus completed new business work | [kanso-workspace-2026-12-08.zip](../../../../../evidence/v08/actual-cold-313/kanso/downloads/36-native-export-2-newwork/kanso-workspace-2026-12-08.zip) | 282,081 |
| Export 3, second empty restore | [kanso-workspace-2026-12-08.zip](../../../../../evidence/v08/actual-cold-313/kanso/downloads/41-native-export-3-restored/kanso-workspace-2026-12-08.zip) | 282,086 |

Both fresh state directories and Chrome profiles did not exist before setup. Each new backend contained only its empty default workspace/inbox and schema metadata: **0 notes, 0 relations, 0 versions, 0 attachments, 0 CRDT documents and 0 tasks** before import. Each new browser started at about:blank with no cookies; the app showed “開始書寫.” [Fresh paths](../../../../../evidence/v08/actual-cold-313/kanso/30-fresh-paths-before-launch.json), [first database](../../../../../evidence/v08/actual-cold-313/kanso/30-fresh1-empty-database.json), [second database](../../../../../evidence/v08/actual-cold-313/kanso/37-fresh2-empty-database.json), [first empty UI](../../../../../evidence/v08/actual-cold-313/kanso/31-fresh1-empty-ui.png), [second empty UI](../../../../../evidence/v08/actual-cold-313/kanso/38-fresh2-empty-ui.png).

The first fresh environment imported Export 1 through the real file chooser. I created **313｜十二月工作坊執行單｜定稿** in the December notebook. Its seven paragraphs include the purpose, pre-event venue confirmation, named owners and exact times, teaching sequence, material quantities, cleanup/return visits and a specific 08:50 handoff decision. I entered the prose with the keyboard, reloaded and compared exact complete text including line breaks. At 320×568, actual touch focused the title textarea, then I appended the final “定稿” suffix. [Written values](../../../../../evidence/v08/actual-cold-313/kanso/34-newwork-written.json), [reload equality](../../../../../evidence/v08/actual-cold-313/kanso/34-newwork-reload.json), [touch focus](../../../../../evidence/v08/actual-cold-313/kanso/35-touch-edit-focus.json), [touch frame](../../../../../evidence/v08/actual-cold-313/kanso/35-touch-title-edit320.png).

The second fresh environment imported the actual completed Export 2 file. Its complete new title and text matched exactly. The original draft remained unfinished. Export 3 was then downloaded through the product. [Actual second import path](../../../../../evidence/v08/actual-cold-313/kanso/38-fresh2-actual-import-file.json), [exact new-work comparison](../../../../../evidence/v08/actual-cold-313/kanso/40-second-restore-newwork.json).

### Full-content comparison result

| Content | Complete original | Final workspace | Result |
|---|---:|---:|---|
| Workspaces | 1 | 1 | Preserved |
| Notebooks | 6 | 6 | Preserved |
| Notes | 14 | 15 | Original 14 preserved; one explicitly edited paragraph and one new note |
| Relations | 3 | 3 | Exact original values |
| Aliases | 24 | 27 | Original aliases preserved; new note’s untitled, initial and final titles added |
| Versions | 26 | 29 | All original versions preserved; one original-note addition snapshot and two new-note versions added |
| Original note attachments | 10 | 10 | Metadata preserved apart from storage path remapping; bytes identical |
| Pending capture | 1 | 1 | Full text, destination, unfinished state, file metadata and bytes preserved |
| Course source records / personal tasks | 0 / 0 | 0 / 0 | Empty nested structures preserved exactly |
| Workspace settings and empty agent data | Original values | Same values | Exact comparison |

**Export 2 → Export 3 has zero business-value differences across every section.** All original media and the pending file match directly. Original → final has only the documented last-paragraph addition, its two update timestamps, the new complete note, three new aliases and three new versions. The original 26 version binaries are identical; thirteen unchanged original document binaries are identical. [Full second-restore comparison](../../../../../evidence/v08/actual-cold-313/kanso/42-newwork-vs-second-restore.json), [full original-to-final comparison](../../../../../evidence/v08/actual-cold-313/kanso/42-original-vs-final.json).

The archive export time and source origin are recorded separately. The ten attachment storage filenames are remapped on import; stable attachment IDs, owning note IDs, names, MIME, sizes and original bytes remain intact. Markdown comparisons record both raw equality and equality after only the explicit attachment filename mapping. Prose, whitespace and line breaks are never normalized. The first raw path-sensitive comparison is retained in [25-original-vs-export1.json](../../../../../evidence/v08/actual-cold-313/kanso/25-original-vs-export1.json).

All ten originals were downloaded and opened again after the second restore. Four PNG copies decoded at 1000×700, original TXT contents were opened, and CSV files were opened and parsed. The pending capture’s 86-byte TXT was also downloaded and opened. [Native original download receipts and opened values](../../../../../evidence/v08/actual-cold-313/kanso/43-second-restored-all-originals.json), [direct comparison including CSV rows and pending file](../../../../../evidence/v08/actual-cold-313/kanso/46-restored-original-downloads-direct-comparison.json).

## First failures and recovery observations

The first paint/focus failures and all controller failures remain in the evidence directory. No candidate code was modified.

| Retained event | Recovery / interpretation |
|---|---|
| Search controller selected a hidden native option | Used the observed visible button[role=option]. Controller targeting error. |
| Offline scope controller tried clicking a native option | Used its observed labeled select and selectOption. Controller targeting error. |
| Native Chrome capture stalled with a background settings tab; one controller cancelled -15 and another timed out -9 | Brought the owned app tab to the foreground, captured through native CDP, and saved later measurements under distinct names. Original first frames retained. |
| Early native image read occurred before the image existed | Later successful image capture and view retained; original failed tool receipt retained. |
| First historical preview was still loading | Waited for the actual loaded version and read both pages and its difference view. Loading frame retained. |
| Pre-close helper expected a Settings Close button after export had already closed Settings | Closed the whole browser from the actual current page. The process/port shutdown proof is retained. |
| Offline search excerpt differed from online attachment-summary text, causing one exact controller selector to time out | Captured all visible offline results, selected using observed excerpt plus notebook, downloaded every remaining original with backend still stopped. |
| Off-screen caret and native narrow zoom limitations | Product findings retained; no repair or score rewrite. |

[Controller failure output](../../../../../evidence/v08/actual-cold-313/kanso/45-harness-failures-retained.json). The differing search snippets did not prevent manual identification using the displayed notebook/time context.

## Isolation and cleanup

The frozen source/dist archive was extracted into owned paths. All candidate app state, Chrome profiles, helper scripts and output remained within actual-cold-313 directories. Formal Training Atlas and Kanso repositories were read-only; no formal build, cache, deployment or service was changed. No provider account, search provider or CAPTCHA was used.

Kanso used four whole Chrome lifetimes and four backend lifetimes: original, cold restart, first fresh restore and second fresh restore. **All eight exited with code 0, and all eight output streams are fully drained with has_more=false.** The retained unsuccessful controllers also exited and were fully drained.

The final check found all fifteen observed Kanso PIDs absent, no remaining own app/Chrome process, and every assigned port **26260–26279 refusing connections**. Atlas’s separate sealed verdict and cleanup receipts remain unchanged. [Complete owned process receipts](../../../../../evidence/v08/actual-cold-313/kanso/45-owned-process-exits.json), [final PID/port receipt](../../../../../evidence/v08/actual-cold-313/kanso/46-final-cleanup.json).

The complete evidence map, native files, screenshots, first failures and scripts are listed in [KANSO-EVIDENCE-INDEX.md](KANSO-EVIDENCE-INDEX.md).
