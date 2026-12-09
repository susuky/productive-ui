# Kanso — independent cold product review 420

## Product decision

**I would use this candidate for daily work notes. I would not describe the complete experience as first-glance exceptional or world-class yet.**

The weighted product score is **8.72 / 10**. The decisive strength is continuity of actual work: the original native workspace survived import, ordinary writing and correction, revisiting, native export, import into an independently empty workspace, and further writing. The original data was compared in full, including native document/version payloads and original media bytes.

The main remaining costs are compact-screen information density. A short history view provides about 126 px of reading height, and a mobile search result can occupy almost 294 px. These are recurring costs when looking up earlier work, although the writing and transfer journeys completed successfully.

This verdict was sealed before reading product source, the Productive UI skill, author reports, implementation narratives, or other reviewers. Only the neutral reviewer entry, its runtime launcher, the frozen native input, rendered UI, and my own evidence were used. The task-start tool automatically returned repository AGENTS.md and a Git path inventory; this incidental exposure is recorded in the pre-UI criteria.

## Criteria fixed before opening the UI

The complete precommitment is in `criteria-before-ui.json`.

| Criterion | Weight | Score | Reason |
| --- | ---: | ---: | --- |
| Trust and continuity of real work | 30% | 9.4 | Full original notes, versions, media and draft attachment preserved; native editing and continued work after transfer succeeded. |
| Capture, writing and revision flow | 25% | 8.7 | Sustained writing, correction, title changes, autosave, native Undo/Redo and reopening worked. The calm editor gives the text a comfortable lane. |
| Find, revisit and connect existing work | 15% | 8.4 | Search finds body fragments and supplies useful context; in-note search and history comparison work. Long mobile excerpts slow scanning. |
| Visual hierarchy, beauty and identity | 20% | 8.4 | The dark-green navigation, warm paper and editorial serif treatment form a coherent identity across states. Some metadata wrapping and space allocation remain less resolved. |
| Adaptation and interaction craft | 10% | 7.8 | Narrow writing and drafts remain usable without horizontal overflow. Short-screen history is cramped and mobile result density is uneven. |

Daily adoption required at least 7.5 and no unresolved continuity or editing blocker in the required journeys. First-glance exceptional required at least 8.5 in each of empty, populated and active states. World-class required at least 9 overall, every category at least 8.5, and no consequential gap in the real workflows.

| Decision | Result |
| --- | --- |
| Daily adoption | **Yes** |
| First-glance exceptional | **No** |
| World-class | **No** |

## First impressions, preserved before extended work

| State | Initial score | Observation |
| --- | ---: | --- |
| Empty | 8.2 | Quiet and purposeful. The green rail, warm page and serif headline make starting a note obvious. The broad static blank area and several creation entrances feel polished rather than unusually resolved. |
| Populated | 8.3 | A handsome index with clear titles, thin rules and useful excerpts. Forty notes remain orderly. Notebook metadata wraps into a narrow right column despite ample central width. |
| Active work | 8.5 | The strongest composition: a large serif title beside a readable body lane, with restrained editing controls. It has a recognizable editorial character and keeps the note list out of the writing area. |

Evidence: `screens/01-first-empty.png`, `screens/05-first-populated.png`, `screens/04-first-active-settled.png`; contemporaneous notes are in `first-impressions.json`.

The first frame 1.2 seconds after import still contained an editor skeleton. That frame remains in `screens/03-import-dialog.png`. The settled editor was then inspected in the same preserved browser profile. The later controller migration did not replace or reseed the workspace.

## Actual work completed

I imported the entire supplied native workspace through Settings. The UI reported **40 notes, 153 versions, 25 attachments and one draft with one attached file**.

I searched for the remembered body term “電梯”, opened the existing west-entrance handoff, and read it to prepare the next working note. I wrote a new 1,056-character work document, `十二月十日｜入口試走與回訪工作簿`, using native keyboard input across ten paragraphs. The content connected the entrance survey, elevator reply, resident arrival, workshop staffing, waiting observations and follow-up calls.

I selected “第一位” using native caret movement and changed it to “每一位”. After autosave, native Ctrl+Z returned the complete body to its prior value and Ctrl+Shift+Z returned the complete corrected value. I also appended “｜待回覆” to the title, then performed native title Undo/Redo with exact before/after values. Leaving the note, opening other work, searching for it again, and reloading retained the full body and title.

I opened an older manual snapshot of the original December plan and compared it with the current version. I used the original workshop layout image and material-budget CSV through their visible download actions. The downloaded 25,034-byte PNG and 309-byte CSV matched their original bytes exactly.

The existing quick-capture draft opened with its original text, target notebook and attached file. I continued it temporarily, undid that text using the native editor, closed it, and reloaded. The complete draft text returned exactly and its attachment remained visible.

At 320 × 568, I used the draft and active editor. At 390 × 400, I added a meaningful evening follow-up paragraph, performed native Undo/Redo, and used in-note search to reach the second of five “回訪” matches. The edited body remained exact. The 320 px viewport had no horizontal document overflow. I also used narrow search to reopen the earlier handoff in the receiving workspace; its full visible body matched the earlier readback.

Key raw outcomes:

- `11-native-body-undo-values.json`
- `12-native-title-undo-values.json`
- `28-draft-edit-undo-reload.json`
- `30-short-edit-native-values.json`
- `31-short-find-affordance.json`
- `32-short-find-and-history.json`
- `45-mobile-find-and-revisit-earlier-work.json`

## Complete native transfer and continued work

The source export was produced through the application's native workspace export and the actual Chromium File System Access Save window. I created a separate unseeded receiving runtime with a new data directory and a different origin. Its empty UI was captured before importing anything. I imported the complete source export through Settings.

The receiving UI reported **41 notes, 155 versions, 25 attachments and one draft with one attached file**. The additional note and versions came from the work above.

I found the new work note in the receiving UI. Its full body and title were exact. I appended a handoff paragraph there, reloaded, and read it back exactly. I opened the imported original draft, confirmed its exact text, and continued it with a new pending action. I also reopened the original layout image, which decoded at **1000 × 700**, and used the original version history in the receiving workspace.

I exported that final receiving workspace through the native UI. It contains **41 notes, 156 versions, 25 attachments, one draft, six notebooks, eight links and 80 aliases**. The continued note is 1,204 characters, and the pending draft is 265 characters.

### Preservation result

The direct full-value and byte comparisons in `44-complete-native-preservation.json` confirm:

- All **40 original note records** are exactly equal.
- All **153 original version records** are exactly equal.
- All **193 original native document/version binary payloads** are byte-for-byte equal.
- All **25 original attachments** retain their original bytes and metadata, with archive storage paths mapped by the existing attachment IDs.
- The original draft attachment's metadata and bytes are exact.
- All original draft text is retained; its final full text equals the intentional receiving-workspace continuation.
- All original notebooks, links, settings, agent data, course data, personal tasks and other native collections are equal.
- All **77 original aliases** remain, and all 80 source-export aliases are retained.
- All 155 source-export versions are retained exactly.
- Every existing source work block remains exact in the receiving note, and its full continued native text matches the UI readback.

Export timestamps, runtime origin, regenerated attachment storage filenames, edit timestamps and the explicitly performed continuation account for the recorded differences. The initial path-based comparison remains available; the subsequent attachment-ID mapping shows that the differently named archive entries carry the same original bytes.

Native artifacts:

- `evidence/v08/kanso-cold-420/downloads/source-native-workspace.zip`
- `evidence/v08/kanso-cold-420/downloads/receiver-final-native-workspace.zip`
- `evidence/v08/kanso-cold-420/43-source-to-receiver-native-full.json`
- `evidence/v08/kanso-cold-420/43-original-to-receiver-native-full.json`
- `evidence/v08/kanso-cold-420/44-complete-native-preservation.json`

The comparison scripts use complete values and direct bytes. No added hash, checksum or fingerprint mechanism was used.

## Consequential gaps

### 1. Short history views allocate too little height to reading

At **390 × 400**, the history reading area measures **125.8 px**, about **31.5%** of viewport height. The date/version controls, restore action and global bottom navigation leave only a few lines of comparison text visible. The mode controls also live in the scrolling reading area, so a long comparison can move them out of view.

The practical effect is repeated scrolling when checking why an older decision changed. I would improve the existing history header and action placement, reclaim the global-navigation space while the full history pane is active, and keep the comparison mode reachable without adding a new row.

Evidence: `42-history-reading-area-consequence.json`, `screens/33-short-history-loaded.png`, `screens/42-history-original-short-geometry.png`.

**Correction preserved:** my immediate comparison-frame impression suggested that the user had to find the first change manually. A settled native interaction showed that the product automatically scrolls to the first difference. Switching from version content at scrollTop 0 to comparison moved to scrollTop 1554, placing the first change 32.1 px below the reading area's top. This is a strength; it is not counted as a defect. The initial frames and corrected measurement both remain available in `44-native-preservation-and-history-position.json`.

### 2. Mobile search excerpts can dominate the result list

At **320 × 568**, settled “電梯” search returned 12 results. Individual rows ranged from about **131 to 294 px**; the original west-entrance handoff occupied **223.9 px** and appeared at y=854. A long matching paragraph becomes a large block of prose inside the list.

This gives useful context but makes scanning several related notes slow. A shorter excerpt centered on the match, with predictable row height and an explicit way to expand context, would better support repeated lookup. The title, notebook and attachment distinctions should remain visible.

Evidence: `46-observe-settled-mobile-search-density.json`, `screens/46-narrow-list-search-settled.png`. The earlier unsettled frame is also preserved and was not used for the settled measurement.

### 3. A few composition choices fall short of the editorial ambition

The desktop index gives long central excerpts substantial space while a short notebook name can wrap awkwardly on the right. The empty screen is coherent but less distinctive than the active editor. These do not interrupt work, but they are part of why the whole product did not meet the precommitted first-glance threshold.

Evidence: `screens/01-first-empty.png`, `screens/05-first-populated.png`.

## Failed attempts and observed recoveries

All steps, errors and raw outcomes remain in `actions.ndjson`, individual result/failure JSON files, and the retained step scripts.

- The first controller used HTTP dispatch. A shared managed-process limit rejected a second short command before dispatch. I closed and drained my own controller, retained the same browser profile/runtime, then reopened one stdin-driven controller. This transition is recorded in `controller-transition.json`.
- A newline-sensitive accessible-name selector, the visible text “版本” instead of its accessible name “版本歷史”, and using textbox for an actual searchbox caused locator timeouts. The corrected calls used observed UI names and roles.
- Attachment downloads used native Save windows, so the initial Playwright download-event wait timed out. One attempted second download while the first picker remained active exposed a raw browser picker error. I preserved that attempt, returned to the observed native window, focused it, and saved normally.
- The first same-turn absolute-path Save attempts had not completed when inspected. Their screenshots and file-not-found outcome remain. Stable native Save-button activation completed the files; the final direct byte comparisons passed.
- Workspace exports initially appeared as zero-byte files while writing was in progress. Later completed exports were used for import and comparison: source 937,285 bytes; receiving final 941,144 bytes.

No product code or original workspace data was changed to make a check pass.

## Reproduction and ownership

The exact runtime instructions came from `docs/reviews/v08/actual-refinement-415/REVIEWER-START.md`. The frozen source and build were extracted under `.artifacts/kanso-cold-420/candidate/`, with the permitted dependency symlink inside that private copy. Both runtimes used the neutral launcher, literal route argument `.`, and explicit `KANSO_REVIEW_ROOT` / `DATA_DIR`.

Resources: headful Chromium on display `:420`, source port 28400 and preview 28401, receiving port 28402 and preview 28403. The initial controller's HTTP endpoint was 28410; the replacement controller used stdin.

Review code and raw step reproduction are under `docs/reviews/v08/kanso-cold-420/`. Evidence, native exports, screenshots and comparisons are under `evidence/v08/kanso-cold-420/`. Cleanup receipts are saved separately after verdict sealing. Formal Kanso and Training Atlas repositories remained read-only, and no Git staging or commit was performed.
