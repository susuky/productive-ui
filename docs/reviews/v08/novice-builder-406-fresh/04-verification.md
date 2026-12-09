# Verification and complete data preservation

Project root: `/home/nvidia/ping/productive-ui`.

Evidence root: `evidence/v08/novice-builder-406-fresh`.

Task: `2d861d78191d4f47b7139c5a8b682ff7`.

All product operations used the full Kanso application through headed Chromium on display :406. One managed Node controller owned its browser, servers, builds and checks. The installed browser-tools plugin list for this task was empty, so Playwright operated the target browser directly.

## Fixed input and complete outputs

The selected working input was the complete continuation ZIP. Its contents were inspected before product source work and were never reduced to a fixture.

| Native file under the evidence `natives/` directory | Bytes | Notes | Versions | Attachments | Drafts |
| --- | ---: | ---: | ---: | ---: | ---: |
| original-complete-input.zip | 846048 | 35 | 136 | 25 | 1 |
| complete-continuation-input.zip | 860894 | 36 | 139 | 25 | 1 |
| baseline-after-daily-work.zip | 868542 | 36 | 140 | 25 | 1 |
| candidate-online-complete.zip | 874429 | 36 | 141 | 25 | 1 |
| candidate-whole-cold-offline-before-fast-close-fix.zip | 880982 | 36 | 142 | 25 | 1 |
| candidate-whole-cold-offline-complete.zip | 887384 | 36 | 143 | 25 | 1 |
| receiver1-empty-before-import.zip | 688 | 0 | 0 | 0 | 0 |
| receiver1-complete-after-new-work.zip | 891469 | 37 | 144 | 25 | 1 |
| receiver2-empty-before-import.zip | 690 | 0 | 0 | 0 | 0 |
| final-complete-workspace.zip | 900101 | 38 | 147 | 25 | 1 |

The original complete source is:
`/home/nvidia/ping/productive-ui/.artifacts/kanso-cold-395/final-native-output.zip`.

The selected continuation source is:
`/home/nvidia/ping/productive-ui/evidence/v08/skill-cold-400/natives/before-whole-cold-return.zip`.

Exact archive entries, full native collection sizes and copied source paths are recorded in `input-native-inventory.json`. The final native also contains one workspace, six notebooks, seven links, 73 aliases, and the original settings, agent, courses, personal-task and graph-dismissal collections.

The initial archive's 35 notes and all 136 versions are unchanged in the selected continuation. That continuation added one note, three versions, one link and two aliases before this task began. The original and selected source archives remain available in full.

## Complete values and original files

`compare-native.py` compares complete native records and directly compares file bytes. Attachment identifiers and imported paths are paired using their full metadata and original bytes, then their known transport references are normalized when comparing native records. Export timestamps and source origins are reported separately. No document content, version payload, draft text, attachment bytes or ordinary metadata is dropped from comparison.

The final selected-input comparison found:

- All 36 input note records remain. Thirty-five full note records and their document binaries are unchanged. The main workshop plan has the intentional content and update-time changes recorded during the UI work.
- All 139 original version records are identical in every field. All 139 original version `.bin` files are byte-for-byte identical.
- All 25 attachment records are retained with matching original metadata, and every original attachment file is byte-for-byte identical.
- The complete capture draft record, destination and file metadata are unchanged. The original draft file bytes are identical.
- Workspace, notebook, link, settings, agent, courses, personal-task, graph-dismissal and HTML-asset collections retain all original values.
- Every original alias record is present with its full value and relative order. Four aliases were added for the two new notes.

The earlier 35-note original archive was also compared directly with the final output. Its 136 version records and native version files, all 25 attachment originals, and the complete draft remain intact.

`native-content-details.json` explains the main note at block level. All 43 original block identities remain. Forty-two blocks are fully identical. One block changes only its inline text from “保養步驟” to “保養與安全檢查步驟”. Three added blocks contain the authored follow-up paragraphs. Full before and after block records and complete new-note records are stored in that file.

Principal comparison records:

- `compare-original-to-selected-input.json`
- `compare-input-to-baseline.json`
- `compare-input-to-candidate-online.json`
- `compare-input-to-final-cold-offline.json`
- `compare-cold-to-receiver1.json`
- `compare-receiver1-to-final.json`
- `compare-input-to-final.json`
- `compare-original-to-final.json`
- `native-content-details.json`

## Actual attachment, history and draft use

The first receiver opened the original spring-workshop note and rendered `workshop-layout.png` at its original 1000 × 700 dimensions. Its PNG and `material-budget.csv` were downloaded through the product's native save dialogs. The downloaded files are saved in `originals-opened/`.

| Original file | Original bytes | Downloaded bytes | Direct comparison |
| --- | ---: | ---: | --- |
| workshop-layout.png | 25034 | 25034 | Identical |
| material-budget.csv | 309 | 309 | Identical |

The receiver opened original version `f0fe9ebf-ad17-411e-bf88-b642bd8f5e2c` through the version picker. The full preview included the older fifteen-degree entrance-table instruction and the original workshop body. The current note retained its twenty-degree instruction and subsequent writing.

The unfinished quick-capture draft was opened in the baseline, after cold/offline return, and in both receivers. Its complete 216-character text and `original-unsaved-draft-attachment.txt` remained. It was closed without committing or replacing the user's pending draft.

Full observations, text and original-version preview are in `receiver-continuations.json`. Screenshots include `receiver1-original-attachment-page-settled.jpg`, `receiver1-original-history-settled.jpg`, and `receiver1-original-draft.jpg`.

## Whole-browser/server cold and offline continuation

The first cold round closed the server normally, wrote while synchronization was unavailable, and observed the native “已存本機・待同步” state. All nine old Chrome processes were gone before the new persistent context launched. The new context started at `about:blank` with `offline: true` and `navigator.onLine === false`. No listener remained on the source server ports. The complete body, including the waiting-to-sync paragraph, returned exactly; the writer could append another paragraph, use note search, and reload offline.

The first complete offline export produced the application's “工作區尚未完整備妥” message. The native save destination was a zero-byte file, retained as `failed-offline-export-unprepared-0bytes.zip`. The product's Settings → Offline download → Full workspace → Download flow was then used. Its dialog reported the full workspace downloaded. No data was inserted into browser storage by the test harness.

The final cold round used the final caret implementation and a completed native full-workspace download:

| Observation | Actual result |
| --- | --- |
| Server close | Exit 0; old server PID absent |
| Old browser | All nine recorded PIDs absent |
| Server ports | No listeners on 27600/27601 |
| Close time | 2026-12-09 18:24:37.434 UTC |
| New context | Created at about:blank, offline option enabled before first navigation |
| Launch observation | 2026-12-09 18:24:38.535 UTC; navigator.onLine false |
| Returned body | Full text exactly equal |
| Fast find → Escape → native typing | Exact intended “與承接人” insertion |
| Offline reload | Full corrected text exactly equal |
| Complete native export | 887384 bytes; all original record and file comparisons passed |

The exact process tree, navigation state, full text, native outputs, preparation and failure details are in `whole-cold-offline.json`. The final cold screenshot is `final-whole-cold-offline-writing.jpg`.

## Two genuinely blank receivers

Receiver 1 used new data and profile directories on 27602/27603. Receiver 2 used different new data and profile directories on 27604/27605. The fresh-path checks are recorded, and both environments exported a native workspace with zero notes, versions, attachments and drafts before importing anything.

Receiver 1 imported the complete offline ZIP, recovered the complete main note and original draft, previewed original history, and downloaded the original files. It wrote “十二月修繕｜回訪提問與承接名單”, reloaded it, and exported a complete native workspace.

Receiver 2 imported that output. It opened the first receiver's new note and compared the entire text, appended useful handoff work, corrected the wording through note search and native selection, reloaded it, and wrote “十二月修繕｜週五回訪整理與下一場安排”. It then exported the complete final workspace.

The first transfer preserved all 36 incoming document binaries and all 143 incoming version binaries exactly. The second transfer retained every incoming version file and all original notes. Its deliberate edits apply to the first receiver's new note; a second new note was added.

## Navigation and editing regression

| Observable task | Baseline | Candidate / final |
| --- | --- | --- |
| Search → final passage → another note → Back | 986 → 564 | 986 → 986 on matched content |
| Same journey after all additional work and transfers | — | 1142 → 1142 |
| Reload returned document | — | 1142 → 1142 |
| Entire main text after reference/return/reload | Present | Exact equality |
| Find third “保養”, correct in place | No note-occurrence controls | Exact expected full body |
| Native undo and redo | — | Full-body equality for both |
| Rapid query → Escape → typing | Initial candidate lost result caret | Exact expected target after correction |
| Editor-focused Escape | Initial candidate panel stayed open | Panel closed |
| No-result query | — | Zero-result status, navigation disabled, close usable |
| Enter / Shift+Enter | — | Next / previous occurrence |
| Chinese composition Enter | — | Occurrence remained 1/12 during composition |
| Emulated touch | — | Next control advanced 2/6 → 3/6 |

Evidence includes `after-continuity-first.json`, `final-continuity-regression.json`, `find-correction-undo-redo.json`, `find-keyboard-states.json`, `find-escape-independent.json`, `cold-caret-first-failure.json`, `fast-close-regression.json`, and `final-interaction-and-zoom.json`.

## Rendered states and independent accessibility checks

The real populated application was operated at 1440 × 1000, 390 × 844, 320 × 568 and 390 × 480. Each size was operated normally and with both fixed-skill 200% text modes, giving 12 states. The two enlargement modes separately covered enlarged root text and a fixed root with enlarged text. The original-state and after-interaction observations were saved by the skill's measurement helper.

For all 12 final layout states:

- Required search controls were visible and passed center-point hit testing.
- There was no document-level horizontal overflow.
- The fixed-skill interface audit reported zero findings in the new panel.
- Independent axe WCAG A/AA checks reported zero violations in the panel.

The default full document surface also had zero axe violations and no incomplete checks. Page-error records remained empty in the final interactive journeys.

Native Chrome 200% zoom was tested separately: the 1440 × 1000 viewport became 720 × 500 CSS pixels with devicePixelRatio 2. The note search remained operable, advanced to 2/6 and did not overflow. Touch input was emulated through CDP; this record does not describe a physical device session.

The initial 320px enlarged screenshots exposed a title-space problem. Those screenshots and the first matrix are retained. The complete matrix was repeated after the phone-toolbar correction. Subsequent Escape and caret changes altered event timing and range restoration; final native editing, zoom and offline replays covered those changes.

Evidence: `find-responsive-matrix.json`, `find-responsive-matrix-before-header-correction.json`, `final-interaction-and-zoom.json`, and the `screens/` files.

## Engineering checks and final lifecycle

The final TypeScript check and production build completed with exit 0. All intermediate typechecks/builds are retained with their actual logs. The project's `python3 scripts/check.py` completed with exit 0 and reported broken links in archived paths outside this candidate; its complete output remains in `logs/project-check.log`.

The build retained the existing large-chunk warning. No warning limit or test threshold was changed.

At the end, all 20 owned child processes, including servers, builds, checks and Xvfb, had exited with code 0. The last nine Chrome PIDs were absent. No listener remained on the used ports. Only the task's rebuildable runtime directory was removed, after those processes closed and their output drained; it occupied 155300 KiB. Root usage after cleanup was 75.87%.

The controller then received EOF. Its final read reported `completed`, `exit_code: 0`, `has_more: false`, cursor 465665. `runtime-close.json` and `controller-completion.json` preserve the native lifecycle observations. Candidate source/dist, original archives, complete outputs, failures and screenshots remain available.
