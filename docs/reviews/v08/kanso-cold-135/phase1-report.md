# Kanso — frozen independent Phase 1 review 135

**Score: 92/100. Daily-use ready: Yes. World-class: No.**

The tested product supports sustained multilingual writing, meaningful native history, complete native portability, and a true cold offline workflow. The remaining weaknesses concern navigation density and consistency, plus clipped interface text on a short screen at 200% text. Those weaknesses prevent the preregistered world-class acceptance gate from passing.

This report was frozen on 2026-12-07 after native workflows and before any Phase 2 analysis. The reviewer read the task, repository instructions, the WebCodex tool skill, and the permitted neutral launcher contract. No product implementation, product design Skill, competing repository, previous review, or previous score informed this assessment. No product edits or Git writes were made.

## Score and acceptance

The original [preregistration](preregistration.md) remains unchanged.

| Dimension | Earned / weight | Reason |
|---|---:|---|
| First-use visual character and craft | 12 / 12 | Deliberate warm writing surface, dark green accents, serif document headings, restrained utility chrome; strong visual distinction between content and navigation. |
| Clarity and discoverability | 12 / 12 | Creation, hierarchy, relationships, tags, history, import/export, and offline download were discoverable through native controls. Feedback described saved, imported, exported, and offline states directly. |
| Writing and revision | 24 / 24 | Actual middle-prose replacement, Undo, Redo, Save, reload, native snapshots, diff, and restoration preserved the complete expected text. |
| Organization and retrieval | 11 / 15 | D01: long-title navigation density (-2). D04: offline parent-collection descendant scope differs from online (-2). |
| Data durability and portability | 18 / 18 | Both complete native round trips preserved all note fields, document/version binaries, and attachment bytes; cold offline editing persisted and was imported successfully. |
| Responsive and accessible operation | 11 / 14 | D02: long-title initial reading cost at small sizes and 200% (-1). D03: clipped location/command presentation at 390×480 and 200% (-2). |
| Repeated-use efficiency | 4 / 5 | D01: expanded long-title tree requires extra scrolling while switching among project notebooks (-1). |
| **Total** | **92 / 100** | **8 points deducted; no S0 or S1 product failure observed.** |

**Daily-use gate passed.** The preregistered threshold was 80 overall, at least 80% in Writing and Durability, no S0/S1 affecting ordinary writing/save/reload/import, and reachable main actions at 390×844 normal text. Writing and Durability both earned full weight; those native operations passed.

**World-class gate failed.** The threshold was 93 overall, every dimension at least 85%, no unresolved S2, and all tested viewports including 200% text plus the cold offline round trip passing. The score is 92; Organization is 73.3%, Responsive is 78.6%, Efficiency is 80%; D01, D03, and D04 remain S2. The cold offline data round trip passed, while its collection navigation exposed D04.

## Workload and native scope

The fictional project was **港灣夜行 / Harbour After Dark**, a researcher’s working notebook about a coastal evening route. Its complete self-authored source is retained in [original-workload.json](../../../../evidence/v08/kanso-cold-135/original-workload.json).

It contains ten distinct, deliberately long titles and substantial Traditional Chinese, English, and Japanese writing. The main original prose is **2,582 characters**. The project covers field synthesis, a night-shift worker interview, rain and early-morning logistics, two pilot proposals, a budget decision, a coding manual, a handover letter, a multilingual meeting brief, and an image index. This creates realistic reasons to move between evidence, decisions, and action notes.

Native UI creation produced three project notebooks, a nested notebook, a native child page, six intentional knowledge relationships, two tags, one favorite, and two actual original PNG attachments. The export contains five notebooks including the native inbox, ten notes, seven links including the child-page link, nineteen native aliases, sixteen native history records, and two attachments. All IDs and native fields are retained in the raw manifests. The ten note IDs are also listed in [native-note-ids.json](../../../../evidence/v08/kanso-cold-135/native-note-ids.json).

The two diagrams are actual PNG files (720×440): a market-corner route sketch and a two-week pilot schedule. They were uploaded through the image picker, rendered in both clean imports, and decoded in a newly launched offline browser. Their actual bytes, rather than filenames or size alone, were compared.

The task was performed through native user controls. Clipboard paste supplied the authored long prose; keyboard selection/insertion supplied edits. No database seeding, direct product API creation, hidden import route, or source inspection was used.

## First use, art direction, and everyday readability

The first screen gives one clear focal point: a bordered paper-like surface titled “第一篇筆記,” a title field, and the green “開始書寫” action. The sidebar’s creation action and notebook area communicate the product structure without a tutorial paragraph. Once content exists, the warm document background and large serif heading establish a recognizable writing environment. Fine separators, restrained green selection states, and a compact formatting row keep emphasis on the prose.

The document body measured 17px at normal text, with a readable sustained-writing column. The visual system remained consistent across the editor, history, settings, import feedback, and offline state. The status changed to “已存本機・待同步” in the offline browser. This feedback was compact and directly useful.

The principal density problem appears once the same long title is represented in an expanded tree, a narrow note list, and the open document. In the populated three-pane desktop view, four note rows consume most of the list’s available height. Expanding the main notebook and its nested notes pushes the other project notebooks below the visible sidebar. The full-width collection is more compact, and Ctrl+K retrieval works well; a researcher switching notes while keeping an editor open still pays the scanning and scrolling cost. See [04-populated-workspace.png](../../../../evidence/v08/kanso-cold-135/04-populated-workspace.png) and [32-online-c-parent-collection.png](../../../../evidence/v08/kanso-cold-135/32-online-c-parent-collection.png).

## Writing, revision, and native history

The middle-edit task replaced a real decision sentence, preserving all surrounding prose:

> Original: 我們暫定將第一階段預算全部投入北側燈柱，並在完工後才訪問夜班工作者。

> Revised: 我們改以兩週的轉角標示與夜間詢問點試辦，先訪問夜班工作者，再決定北側燈柱的設備預算。

The corrected operation focused the editor first, selected the entire target sentence, checked the visible selection, and inserted the new sentence. The complete resulting editor text equaled the expected whole-document replacement. Native Undo returned the entire original text; native Redo returned the entire revised text; Ctrl+S followed by reload returned the entire revised text again. Evidence files preserve each full state: `main-correct-middle-edit.txt`, `main-correct-undo.txt`, `main-correct-redo.txt`, and `main-correct-save-reload.txt`.

Native history then received a manual snapshot, a meaningful additional meeting paragraph, and a second manual snapshot. The older snapshot’s preview and difference view were opened, and “還原此版本” restored the complete expected prior document. [07–10 history screenshots](visual-evidence.md) and `main-second-history-version.txt` / `main-restored-history.txt` retain this work.

Ctrl+K retrieved Mara’s interview and the long main title. Search showed a clear empty result for a query with no match. A newly mounted editor on the short viewport at true 200% text accepted native keyboard input; Undo restored its full prior text.

A selection-order mistake in the review harness initially inserted text at the wrong caret. That attempt and its Undo/Redo/reload states remain preserved. It is H02 below, carries no product deduction, and was followed by the corrected, full-text-verified operation.

## Responsive and true 200% text observations

The tested viewports were **1440×960**, **390×844**, **320×568**, and **390×480**. Each received normal text and verified 200% text checks. Editor, newly opened menu, and newly opened dialog states were included; search-result rerender and a newly mounted editor were checked separately.

The accepted scaling method removed the prior test stylesheet, waited for native computed fonts to settle, recorded each element’s own baseline, and applied exactly that baseline ×2 in a removable stylesheet. It waited again and measured the actual computed result. Typical verified pairs were body 17→34px, desktop title 35.2→70.4px, mobile title 28.8→57.6px, header controls 14→28px, and dialog input 16→32px. Current measured text/control ratios were 2.0. The raw metrics retain detached elements rather than pretending those elements were measured.

The earlier 12/13-series scaling attempts are retained as rejected harness evidence. Repeated application before the native typography settled allowed a doubled body size to become a later baseline. Those files do not count toward a 200% pass. The accepted 14/15/27-series metrics and the complete method are listed in [visual-evidence.md](visual-evidence.md) and [operations.md](operations.md).

Normal phone layouts support the core workflow without document-wide horizontal overflow. At true 200%, long titles fill the first narrow or short editor viewport, requiring extra scrolling to reach the body (D02). The body remains reachable and editable.

At 390×480 and true 200%, the nested notebook breadcrumb wraps into a fixed-height header and loses its bottom line. The short-screen menu can scroll all the way to its final command; the fixed bottom navigation overlaps the lower part of that final row. This is a presentation/access problem, not an assertion that the last action was unreachable. The final command’s measured box was x=172, y≈370.94, width=208, height≈53.09 in a 390×480 viewport; the visually inspected screenshot shows the overlap. See [15-short-remounted-editor-200.png](../../../../evidence/v08/kanso-cold-135/15-short-remounted-editor-200.png), [27-short-menu-200-final.png](../../../../evidence/v08/kanso-cold-135/27-short-menu-200-final.png), and [28-short-menu-200-bottom.png](../../../../evidence/v08/kanso-cold-135/28-short-menu-200-bottom.png).

## Complete native portability results

Five complete native archives are retained, with their full extracted contents:

| Archive | Meaning |
|---|---|
| `native-export-a.zip` | Original online workspace after workload, revisions, native history, and responsive work. |
| `native-export-b.zip` | Export from a fresh empty runtime after native import of A. |
| `native-before-offline.zip` | A after native full-workspace offline setup, before full shutdown. |
| `native-offline-output.zip` | Actual native export made after cold offline read/edit/save/reload, with all owned servers stopped. |
| `native-offline-reimport-c.zip` | Export from another fresh empty runtime after native import of the actual offline output. |

Each archive has **39 entries**: the raw workspace manifest, ten Markdown notes, ten original document binaries, sixteen original version binaries, and two PNG attachments.

### Original online export → fresh native import

The entire A and B manifests were compared recursively, including every native field and every full content value. **Four raw differences** were found:

1. Attachment 1 storage `path` changed to the filename allocated by native import.
2. Attachment 2 storage `path` changed likewise.
3. `exported_at` changed for the new export.
4. `sourceOrigins[0]` changed from port 24272 to port 24274.

All ten note records, including IDs, hierarchy, full rich content, tags, favorite/trash flags, source fields, positions, excerpts, and creation/update/list timestamps, were identical. All ten document binaries and all sixteen version binaries were byte-for-byte identical. Attachment IDs remained identical; mapped attachment bytes equaled both the source archive and the original PNG fixtures.

The raw archive path union contains 41 names because the two attachment filenames changed. Thirty-five same-path entries are identical. The six raw differing entries comprise two removed and two added attachment paths, the workspace manifest, and the image-index Markdown file. That Markdown difference contains the two rewritten relative attachment paths; its full before/after text and unified diff are retained. No field was omitted to make the comparison pass.

### True cold offline sequence

The native “離線下載” control was set to **完整工作區** and completed for all ten notes. The visible completion state reported **47.4 MB**, with **801 resources** cached. The browser was closed entirely. Both owned runtimes were stopped and their output drained. All twenty original runtime/browser PIDs were absent, ports 24272–24275 were closed, and shared port 19544 remained alive.

A new browser process reused the owned profile. Offline mode was set **before its first navigation**, and its initial page was **about:blank**. It then opened the product while both owned servers remained stopped. The main text matched the complete online text, both PNGs decoded at 720×440, and the following meaningful field paragraph was appended:

> 離線現場補記：22:55 的末班車提早到站，詢問點需要保留一張能直接指向替代步行路線的紙本地圖。這段在關閉所有伺服器後完成並儲存。

Ctrl+S and a page reload preserved the entire edited document. Native workspace export succeeded from that offline browser.

The full pre-offline versus offline manifest contains **four raw differences**: the new content block, the main note’s `updated_at`, its `list_updated_at`, and `exported_at`. Exactly three archive entries changed: the main document binary, its Markdown note, and the manifest. All sixteen original version binaries and both attachment bytes remained unchanged. The new text was represented in the current document; the export retained the sixteen existing native history records.

The offline parent notebook collection showed two direct notes, while the same parent’s online list included four notes with descendants. The nested records still existed, appeared in the sidebar, and were searchable. This reproducible scope/count inconsistency is D04. The raw manifests show the hierarchy and records survived.

### Actual offline output → another fresh native import

The offline browser was fully closed and its nine owned PIDs were confirmed absent. A fresh empty runtime C and a fresh browser profile then imported `native-offline-output.zip` through the native picker.

The complete main text matched the offline reloaded document, and both actual images decoded. Export C again had exactly the four expected raw changes: two native attachment storage paths, export time, and source origin. **Every note field, all ten current document binaries, and all sixteen original version binaries were identical to the actual offline output.** Both attachment byte sequences still matched the original fixtures. Across A, B, pre-offline, offline, and C, all sixteen original version binaries were identical. C’s online parent collection again displayed four notes.

Raw comparison files preserve all differences, including native path/time/origin changes. The standalone [comparison script](scripts/compare-native.py) performs exact recursive JSON and byte comparisons without field exclusion or hashes.

## Deduction ledger

All original provisional deductions remain in `driver-operations.jsonl`; final records were appended. No original deduction was erased or silently normalized.

| ID | Original and final deduction | Severity | Concrete effect and evidence |
|---|---|---|---|
| D01 | Organization -2; Efficiency -1. Retained. | S2 | Four realistic long-title rows consume most of the narrow reading-list height, and the expanded tree moves other project notebooks below view. 04. Full-width collection and Ctrl+K mitigate it; 32 does not remove the repeated switching cost in the editing layout. |
| D02 | Responsive -1. Retained. | S3 | Full long titles occupy the first 320×568 / 390×480 editor viewport at actual 200% text. The body remains reachable; this is an extra initial scrolling cost. 14-narrow-editor / 14-short-editor. |
| D03 | Responsive -2. Retained; later menu evidence appended. | S2 | Nested location text clips in the short-screen fixed header; the bottom navigation partially covers the last menu row after native scrolling. 15 / 27 / 28. All menu controls were measured at actual 2×; the menu reaches its end. |
| D04 | Organization -2. First recorded after cold offline follow-up. | S2 | Same parent collection is four notes online, two direct notes offline, four after offline-output import. 04 / 23 / 32 and full raw manifests. Nested data remains searchable and intact. |

## Harness failures and corrections

| ID | Failure retained | Correction and score treatment |
|---|---|---|
| H00 | Absolute WebCodex working directory was rejected as outside the permitted workspace. | Relative `cwd: "."` used. No product deduction. |
| H01 | Parent-notebook picker was targeted as a button; the native target was an option. The incorrect locator timed out. | Used the observed role=option. No product deduction. |
| H02 | Editor focus after constructing a DOM selection collapsed that selection, so insertion landed at the wrong caret. Original full failed states were retained. | Focused first, selected and checked the full sentence, then used keyboard insertion. Full Undo/Redo/Save/reload comparisons passed. No product deduction. |
| H03 | Early 200% attempts reused unsettled computed font baselines. An initial inheritance hypothesis was logged before the timing correction was established. Both remain in the log. | Removed overrides, allowed native typography to settle, then measured per-element baseline and actual 2× after each new state/rerender. 12/13 artifacts excluded; 14/15/27 accepted. No product deduction. |
| H04 | A native select option was targeted as visible text, causing a timeout on a hidden option. | Used the native select control's option selection; download then completed. No product deduction. |
| H05 | Connector reads sometimes returned queued/null results, and an orchestration access to `result.next_cursor` failed. A later connector write timed out before producing output. | Observed the same job/process, then reused the same request ID when the prior write was shown absent. No operation was restarted with unknown status. No product deduction. |

The editor retained full content during the scaling harness correction. Failed selections, rejected scaling metrics, and raw tool-operation commands remain available alongside successful evidence.

## Priorities from the observed experience

1. **Keep parent-collection scope consistent offline.** The same notebook should show the same descendant set/count when its complete data is downloaded. This is the clearest behavioral inconsistency in the review.
2. **Fit short-screen chrome to actual text size and safe visible height.** The location path and last menu row need complete readable presentation at 390×480 and 200%, while retaining compact controls.
3. **Reduce repeated long-title navigation cost.** Compact tree/list title presentation with access to the complete title would preserve orientation and expose more notebooks without adding another row of explanatory UI.

The strongest parts should be preserved: the distinctive quiet document surface, compact feedback, direct history workflow, and the native archive that retained full structured data and original binaries through a genuine offline cycle.

## Evidence and resource closure

The evidence directory is `evidence/v08/kanso-cold-135/`. [Visual evidence](visual-evidence.md), [operation notes](operations.md), the unchanged [preregistration](preregistration.md), and [reproduction scripts](scripts/) provide the navigation map. The raw archives and extracted manifests are complete.

A/B/C runtimes were deliberately stopped, each reached exit -15, and their process output was drained. All owned browser/runtime PIDs were absent; ports 24272–24275 were closed; shared port 19544 remained alive. Disk use remained 76%, below the 80% guard. Only owned disposable profiles/runtime directories are removed after preserving raw evidence. Final cleanup and driver completion are recorded separately in `cleanup-and-process-closure.json`.

**Phase 1 is frozen at 92/100, daily-use ready Yes, world-class No.**
