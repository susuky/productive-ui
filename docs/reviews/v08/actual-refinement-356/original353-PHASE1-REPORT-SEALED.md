# Kanso cold review 353 — phase 1 sealed report

## Verdict

**93 / 100. Daily-use: Yes. First-view wow: No. World-class product experience for a novice: No.**

I would use this notebook daily. Creating and correcting real notes is straightforward, search finds useful passages, and the complete workspace survives cold offline use and two fresh installations. The remaining novice burden is concentrated in adding files and reading long historical versions. The visual character is calm and distinctive; my immediate response was appreciation, not surprise.

This evaluation was sealed before reading the later skill package or alternative-skill comparisons. The scoring rules were written before seeing the product. Neither the initial reactions nor this score will be replaced by a later comparison.

## Score and explicit deductions

| Dimension | Score | Deduction and observation |
|---|---:|---|
| Subjective aesthetic quality | 8 / 10 | −2: The green-and-paper identity and large Chinese titles are inviting. The very large empty first canvas and restrained presentation did not produce an exceptional first-view reaction. This is a subjective judgment, preserved separately from functional evidence. |
| Visual recognition and orientation | 9 / 10 | −1: Primary writing, search and draft actions are clear. A general file insertion entry was not obvious in the writing toolbar. I first inspected block operations, then reached File through the slash menu; the visible toolbar media action is Pictures. |
| Everyday task completion | 19 / 20 | −1: All planned work completed. After choosing a file, the media dialog foregrounds a technical attachment URL and still requires Insert. The file's identity and completed state could be easier to recognize. The automation timeout caused by skipping Insert is recorded separately. |
| Interaction reliability and correction | 20 / 20 | No deduction. Native Undo/Redo, correction, save/reload, return, cold offline editing and restoration all passed. |
| Information architecture | 8 / 10 | −2: Long version bodies are split into pages of 20 blocks. This adds page navigation within version navigation and makes a complete historical read more laborious. |
| Phone and enlarged reading | 9 / 10 | −1: The selected version timestamp is truncated at 320 px. The rest of the tested narrow and enlarged flows remained readable and operable. |
| Complete data continuity | 20 / 20 | No deduction. Both blank-install restores passed complete value and byte comparisons, including all historical versions and the original pending draft. |
| **Total** | **93 / 100** | **7 points deducted.** |

A high continuity score follows the observed transfer results. The novice-world-class verdict follows the observed discovery and history-reading burden. Both are intentional parts of this rubric.

## First impressions, retained exactly

The pre-view criteria are in `RUBRIC-SEALED.md`. The first empty screen is recorded in `FIRST-IMPRESSION-EMPTY-SEALED.md`, with `01-empty-first.jpg`. I immediately understood naming the first note and choosing 開始書寫. I liked the quiet visual character. First-view wow was No.

The first imported-workspace capture is retained in `FIRST-IMPRESSION-EXISTING-SEALED.md` and `04-import-confirmation.jpg`. A capture taken after a 1.2-second wait following import still showed a loading skeleton and the successful import toast. The subsequent settled image, `05-existing-settled.jpg`, shows the full long note. This is a captured first-frame state, not a measurement of total loading duration. The initial existing-workspace response was also No for wow.

The settled editor and the later overview are visually coherent. The overview presents note titles, useful excerpts and notebook locations in a readable list. The large writing area remains the strongest part of the visual experience.

## Real work completed

I created **週末閱讀小聚｜十二月十九日**, including a purpose, date and place, timed agenda, tea and snack budget, assigned follow-up, and venue access details. I attached the original `reading-group-budget.csv` through the native file interface.

I deliberately wrote the wrong gathering time, used the visible 復原 button to remove that change, used 重做 to restore it, and corrected the sentence to the intended three o'clock start. `undo-redo.json` retains all four complete text states and their direct checks. Screenshots 11 through 14 show those states.

I searched for the old note's word **插座**, opened a result with a matching passage, returned to the new note through workspace search, continued the note, reloaded, and read back the added paragraph. Search showed the matching sentence and notebook location, which made selection easy.

The complete old workshop plan was read through the editor, including its later paragraphs. The original room-plan image, budget CSV and pending draft file were downloaded through their native links. Their original bytes were retained for direct comparison.

During the interval between the two restore cycles, I created **閱讀小聚｜採買與回覆紀錄**, with attendance responses, purchase arrangements and handover responsibilities. I added the original `reading-group-replies.csv`, returned to the first new note, recorded the attendance update, and reloaded it before making export B. Screenshots 51 and 52 document this real work.

## Desktop, phone and actual 200% zoom

| Condition | Actual work and observation | Evidence |
|---|---|---|
| 1440 × 1000 | Empty start, complete imported notes, new writing, corrections, search, history, draft, attachment insertion and overview | 01, 05, 10–26, 50 |
| 390 × 844 | Long original note and returned new note were rendered and viewed | 28, 34 |
| 320 × 760 | Search, new paragraph entry, version panel and original draft were operated | 29–33 |
| Native Chrome 200% | Native X11 keyboard shortcuts set Chrome zoom. A meaningful seating-arrangement paragraph was added in the enlarged view | 35, 36, `native-zoom200.json` |

The native zoom evidence records viewport width changing from 1440 to 720 CSS pixels and devicePixelRatio changing from 1 to 2, while visualViewport.scale remained 1. The test used the actual browser zoom control.

The phone layout uses one writing pane and a compact bottom navigation bar. Text wraps cleanly at both widths. The 320 px version picker truncates the selected timestamp; the full selector can still be opened. This is a recognition cost for nearby historical versions, rather than a lost-action result.

## Full cold offline procedure and result

The product's **設定 → 離線下載 → 完整工作區** flow was used until the interface showed 已下載. I then closed the entire owned Chrome context/process tree and the owned app server. The app and preview ports were confirmed closed.

Chrome restarted in the same owned profile with only `about:blank` open. Offline was set before the first application navigation. The resulting page reported navigator.onLine false and an active service-worker controller. The server remained stopped.

In that state I read old content, viewed/downloaded the original image and CSV, opened the original draft and downloaded its file, added a substantive offline paragraph, reloaded, read the paragraph back, and exported the complete workspace through the native export control.

An initial history-reading pass discovered that long version bodies use native pagination. The first pass, which read only each initial page, remains preserved. I then performed a second full-process cold launch and used the native 下一頁版本內容 controls to read **all 19 notes, all 57 versions, and all 94 history content pages** while every assigned service port remained closed. Every expected text passage was present.

Evidence: `cold-shutdown-proof.json`, `cold-offline-result.json`, `cold-pagination-shutdown-proof.json`, `cold-pagination-before-navigation.json`, and `cold-offline-all-ui-pages/`.

## Complete transfer evidence

| State | Notes | Versions | Attachments | Notebooks | Links | Pending draft |
|---|---:|---:|---:|---:|---:|---:|
| Complete supplied input | 18 | 52 | 12 | 6 | 3 | 1 with its original file |
| Export A, made offline | 19 | 57 | 13 | 6 | 3 | 1 with its original file |
| First blank install, before import | 0 | 0 | 0 | 1 default inbox | 0 | 0 |
| Restore A native readback | 19 | 57 | 13 | 6 | 3 | 1 with its original file |
| Export B, after real additional work | 20 | 59 | 14 | 6 | 3 | 1 with its original file |
| Second blank install, before import | 0 | 0 | 0 | 1 default inbox | 0 | 0 |
| Restore B native readback | 20 | 59 | 14 | 6 | 3 | 1 with its original file |

Both blank installations used distinct, initially empty runtime directories and fresh browser profiles. Each was exported before import. No storage-state clone or seeded database was used.

`original-input-preservation.json` shows that the supplied 18 notes and all original fields, 52 version binaries, 12 attachments, document binaries and original draft/file survived the initial native import and subsequent work unchanged.

`restore-A-full-comparison.json` and `restore-B-full-comparison.json` compare every business value, every original attachment byte, every document binary, every version binary and every pending draft file. Both passed with no business differences and no byte differences. The comparison reads the existing native ZIP format and directly compares values and bytes. Export timestamps, origin addresses and remapped attachment storage paths are recorded as transport details. Attachment identity and bytes are compared through the native manifest.

The first restored installation was read through the native UI across **19 note bodies, 57 versions and 94 historical content pages**. The second restored installation was read across **20 bodies, 59 versions and 96 content pages**. There were no missing text passages. The per-note files preserve full readback text and every historical page.

The final UI checks also independently downloaded the second CSV, the original workshop image and original pending-draft file. Those bytes matched the originals. The offline paragraph and between-restoration attendance update were both visible after restore B. See `restore-B-final-ui-checks.json` and screenshots 55–58.

## First failures and tool mistakes

These records were retained and were not charged as product failures:

1. The first harness launch used an absolute cwd rejected by the tool path validator. A project-relative cwd launched the single reusable worker.
2. The upload script attempted to click workspace search while the media dialog still awaited Insert. The modal correctly intercepted the click. The already-uploaded file was then inserted through the visible button.
3. A search locator matched both dialog and combobox; it was corrected to the combobox role.
4. Search results used a different explicit role from the assumed button selector; the existing observed title inside the search dialog was used.
5. The first X11 lookup searched for the wrong window class. The observed Chromium window was then focused and native zoom verified.
6. Image-read requests following failed operations referenced captures that had not been created. They produced file-not-found tool outcomes.
7. The first automatic full-history read stopped at the first 20-block page. Its missing-text output is preserved in `restore-A-ui-readback/`. The completed paged passes are stored in separate directories.
8. Temporary queued tool jobs were observed using their existing durable job IDs. No unknown mutation was repeated and no replacement worker was started.

The four controller exceptions are indexed in `tool-failures-preserved.json`; all controller input and results remain in the JSONL evidence. The first skeleton frame is also retained.

## Concrete improvements suggested by this review

- Put general file insertion in the existing writing insertion control so a new user can find it without knowing slash commands.
- After a local upload, make the filename and ready-to-insert state the main content of the media dialog; keep the technical URL in its relevant detail control.
- Let a long historical note be read continuously, or provide a clearer way to move directly through the complete version.
- Shorten the selected timestamp presentation at narrow widths while preserving its distinguishing time and the complete value in the selector.

## Scope, provenance and cleanup

The neutral starting document was `docs/reviews/v08/actual-refinement-344/REVIEWER-START.md`. The frozen candidate and complete native input named there were used. No other review, grade, implementation diagnosis or historical conclusion was read to guide phase 1.

The actual runtime was Node 24.15.0, Chrome 159.0.8154.6 and the supplied installed Playwright entry. The neutral entry specifies Playwright 1.65.2, React 19.3.1, Vite 8.3.8, TypeScript 7.0.2, Yjs 13.6.33 and BlockNote 0.57.0. The supplied built application was launched without rebuilding or altering candidate product code.

All runtime data, profiles, screenshots, exports, scripts and reports belong to the assigned 353 directories. Formal Kanso and Training Atlas sources and deployment state remained untouched. No Git stage, commit or push was performed.

At phase 1 completion, all owned product browsers, servers and Xvfb :353 were stopped. Ports 26840–26859 had no listeners, and no owned product processes remained. `phase1-cleanup-proof.json` records the exact PIDs and checks. The single reusable controller was retained for the newly authorized phase 2 comparison.

### Artifact roots

- Report and sealed rubric: `docs/reviews/v08/kanso-cold-353/`
- Rendered, interactive and comparison evidence: `evidence/v08/kanso-cold-353/`
- Complete private native backups, owned candidate and runtime profiles: `.artifacts/kanso-cold-353/`
