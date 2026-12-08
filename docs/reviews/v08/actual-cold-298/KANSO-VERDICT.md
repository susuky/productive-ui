# Kanso — independent verdict 298

## Decision

**I would adopt Kanso as my daily writing and workshop knowledge workspace. It scores 89.3/100 and falls just below my world-class threshold.** Its strongest qualities are the calm first view, comfortable long-form writing, useful search context and unusually complete preservation of content, history and original files. The remaining gap is in the last part of everyday handling: inspecting an attachment while a capture is still unfinished, moving between long historical content, and keeping enlarged text economical on the shortest screen.

This judgment was sealed after the complete native journey, before reading implementation code, producer reports, prior verdicts or the Productive UI Skill. The previously sealed rubric requires at least 90/100, every dimension at least 8/10, and no meaningful normal-work loss or recovery blocker.

| Criterion | Weight | Score /10 | Weighted points |
|---|---:|---:|---:|
| First view, hierarchy, motivation | 15 | 9.0 | 13.5 |
| Complete daily workflow | 30 | 8.6 | 25.8 |
| Durable content and recovery | 25 | 9.5 | 23.75 |
| Search, navigation, clarity | 15 | 8.8 | 13.2 |
| Small screens, keyboard, enlargement | 15 | 8.7 | 13.05 |
| **Total** | **100** | | **89.3** |

## Why I would choose it for daily work

The first settled view gives the working document a clear visual identity. A large serif title, restrained green accent and narrow formatting toolbar establish hierarchy without competing with the text. The left navigation puts new work, the unfinished capture, search and notebooks where I expect them. The body measure supports reading a complete workshop plan. The screen motivates continued writing through the real note and its pending work. Evidence: `FIRST-VIEW.md` and `screenshots/kanso-first-settled1440.jpg`.

I used the complete supplied workspace: 14 notes, six notebooks, three manual relationships, 24 aliases, 26 stored versions, ten attachment records and one unfinished quick capture with its original 86-byte file. I inspected the existing long workshop plan, source material, the spring plan, same-title doorway notes, relationships and history. The three same-title doorway notes were a useful retrieval test: workspace search for 西側門 showed distinguishing notebook/path and attachment context. I opened the intended result with the keyboard. The local note filter could narrow the list and return to the full workspace. Evidence: the search screenshots and runs `011`–`014`, `022`–`024`, `037`–`042`.

Ordinary correction worked. I appended a concrete handoff to the original December plan, then added an incorrect ten-table-card statement and used Undo. The first collection compared trimmed text; that limitation is retained explicitly. The later exact comparison stored the complete before, edited and after strings and found **before === after**, 1,106 characters including whitespace and newlines. The final native business comparison preserves every original content block except the explicitly added handoff and offline continuation. Evidence: `kanso-exact-undo-business-text.json`, `offline-edits-full-text.json`, and `exact-native-comparison-final-complete-post-restore.json`.

The complete original files were discoverable in their owning notes and actually downloaded. The original workshop diagram was a real 1,000 × 700 image, not a recreated thumbnail. The budget stayed a 309-byte CSV, and the source text files kept their original bytes. All ten original attachment records were accounted for by direct original-byte comparison. The unfinished capture retained its complete content, notebook destination and original filename through closure, offline return, export and fresh restore.

For the offline journey, the entire browser and actual backends exited with code 0. The new Chrome used the same owned profile, started on about:blank, and was put offline before its first app navigation. The actual navigator.onLine values were false before navigation and true after navigation. The servers stayed stopped, connection probes failed, and a unique same-page no-store request with the service worker bypassed failed with Failed to fetch. Under those recorded conditions, I read and continued the original long note, reopened the unfinished capture, and actually downloaded the original workshop image and doorway text file. Evidence: `whole-close-offline-before-navigation.json`, `whole-close-offline-protocol.json`, `offline-edits-full-text.json`, and the two `kanso-*-original-offline.json` download receipts.

## The complete new-work journey

I exported the entire workspace through the native **匯出工作空間** action, then imported that actual downloaded ZIP into an empty backend and fresh browser. The restored workspace contained the original notes, files, history and pending capture.

I then wrote **十二月工作坊｜西側入口與桌牌交接**, a complete six-paragraph handoff covering purpose, the unmeasured doorway, named responsibilities, original source materials, observations and completion criteria. I moved it into 十二月工作坊, inserted the original workshop image and original budget CSV, and created a manual relationship to 河岸修繕工作坊｜十二月計畫 labeled **入口與桌牌交接**. Both inserted files were actually downloaded from their new note. The image rendered at 732 × 512 CSS pixels from its 1,000 × 700 original. Evidence: `new-work-manifest.json`, runs `060`–`072`, and `screenshots/kanso-complete-new-work-desktop.jpg`.

After shutting down the whole browser and backend, the new note returned with all six paragraphs, its notebook, original media and manual relationship. I exported the native workspace again. It contained 15 notes, six notebooks, four links, 26 aliases, 34 versions, 13 attachment rows and the original capture draft. Two new attachment rows belong to the visible image and CSV. A third CSV row came from my first upload, where I dismissed the native dialog before pressing Insert; that canceled collection action and its bytes remain in the archive. The final complete note contains the intended image and CSV.

The final archive was restored into a further empty backend and fresh browser. I reopened the complete new note, its relationship and original pending capture, and actually downloaded the image and CSV again. A further native export after that restore yielded exact full-value equality for all 15 notes, six notebooks, four links, 26 aliases and 34 versions. All 13 attachment bodies and the 86-byte pending capture file were byte-for-byte equal. The 13 attachment metadata differences were solely newly assigned storage filenames; note ownership, IDs, names, MIME, sizes, source text and content references remained unchanged. Evidence: `final-complete-native-chain.json`, `final-native-roundtrip-full-business.json`, `final-native-roundtrip-summary.json`, and runs `085`–`090`.

## Specific gaps below world-class

### 1. A pending capture's attachment cannot be inspected in place

The unfinished quick capture shows `original-unsaved-draft-attachment.txt` and a Remove attachment control. The filename is a plain span, with no open or download control. I clicked the filename in the fully restored final workspace: the body remained exactly unchanged, no new page opened, no download event appeared, and the action's unique download directory remained empty. The original file is correctly retained in native exports, but the daily capture UI does not let me inspect it while keeping the capture unfinished.

This matters in the supplied work. The capture deliberately awaits a doorway measurement; I should be able to consult its source file before deciding what to write or whether the item is ready to submit. An open/download affordance beside the existing remove action would complete that workflow without adding a new row. Evidence: `kanso-pending-file-native-click.json`, `screenshots/kanso-pending-original-file-click-outcome.*`, and `screenshots/kanso-final-complete-original-pending-capture.*`.

### 2. Long historical reading requires repeated page traversal

The supplied original manual version contained 42 blocks. The native history view exposed it in pages of 20, 20 and 2 blocks. I read all three pages and the final export preserved the full original version. The pagination is usable, but it slows a common comparison task: finding a particular earlier paragraph in a long plan requires stepping through pages of historical content. A direct paragraph jump or a continuous readable version view would make this part of daily knowledge work feel as fluid as the main editor. Evidence: `screenshots/kanso-original-manual-version-read.*`, `screenshots/kanso-original-version-page2.*`, `screenshots/kanso-original-version-page3.*`, and runs `041`–`042`.

### 3. The shortest text-enlarged view spends a large share of the opening screen on the title

At 320 × 568 with true text-only 200%, the original Chinese title wraps into three tall lines, followed by the underline and formatting toolbar. The first paragraph begins well down the screen; only a small portion of the plan is visible at once. It remains readable and there is no measured horizontal page overflow. The normal 320-wide layout is much more efficient. A title treatment that takes less vertical room at this width would improve repeated reading and writing with enlarged text. Evidence: `screenshots/kanso-text200-320x568.jpg`, `screenshots/kanso-normal-320x568.jpg`, and `layout-matrix.json`.

The desktop document is attractive and the toolbar stays compact. The remaining navigation and filing operations often live in the note-actions menu or a side panel. I could complete them, but the strongest version of this product would make the transition from writing to examining the attached source or earlier version feel less segmented. This is a refinement judgment grounded in the actual complete writing, linking, filing and historical-reading sequence.

## Viewport and enlargement evidence

I inspected 1440 × 900, 390 × 844, 320 × 800 and 320 × 568 at normal size and true text-only 200%. The text-only method doubled computed fonts at the same CSS viewport and DPR 1, with measurement retained for each matrix entry. Chrome-native 200% zoom was tested separately using the actual browser appearance setting; it produced 720 CSS pixels and DPR 2 from the 1440 physical-pixel window. Keyboard search selection and exact Undo were exercised in the normal workflow. Evidence: `layout-matrix.json`, runs `025`–`028` and `034`, and `screenshots/kanso-native-chrome-zoom200.jpg`.

## First failures and their classification

An early screenshot 800 ms after import still showed a title skeleton; the immediately following DOM read already contained the full note, and the settled first-view capture is preserved separately. Some automation selectors assumed a button's text rather than its actual accessible name or role. One move action targeted the notebook behind an open modal; the correct option inside the native dialog worked. The generic-file upload was initially dismissed before Insert; the observed native Insert action completed the intended attachment. A data-preview-width value of zero was investigated; the actual image rendered at its normal 732-pixel display width, so it is not an image-rendering defect. All of these first attempts remain in the evidence and receive no product deduction.

The pending-file inspection above is different: the correct native UI was visible, the actual filename was clicked, and no inspect/open/download action was supplied. That observed product limitation contributes to the daily-workflow score. No content-loss defect was observed in the completed Kanso chain.

## Final adoption judgment

I would make Kanso my daily workspace for these notes because the writing surface is inviting, corrections behave predictably, retrieval has useful context, and the complete record survives offline return and native migration. It narrowly misses the independent 90-point threshold. Completing in-place source inspection for pending captures and reducing the effort of long-history and enlarged-text reading would address the concrete remaining gaps.
