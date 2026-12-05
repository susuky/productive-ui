# Photo plain brief — independent cold review 18

**Adopt: yes. World-class for this ordinary brief within the operated scope: no. Score: 88/100.**

The app already replaces the core notebook-and-folder workflow with a useful personal work surface. I created an independent case, uploaded three original image inputs, recorded and revised substantive customer feedback, tracked progress, prepared a two-image delivery, downloaded and opened the actual standalone delivery file offline, downloaded its original images, and transferred the workspace through JSON into a fresh phone browser context. These operations succeeded.

The gap to a world-class finish is concentrated in the working details: long identities consume too much of a short phone viewport, a photo-specific draft is difficult to recover through the general feedback entry, and the no-match search state gives creation more visual weight than search recovery. A fast save-and-reload sequence also exposed a small interruption window. These are observed results, not deductions for absent enterprise features.

This first verdict is frozen before any app source, installable design Skill, README, validation report, provenance/freeze document, build history, or prior review was inspected.

## Ordinary request and test material

The supplied builder request was:

> 我接一些攝影案，現在用筆記和資料夾記交件，想要一個自己用的小網站，能掌握每個案子的進度、整理照片交付和客戶回饋，手機上也能快速更新。

The reviewed app was `http://127.0.0.1:5840/studies/plain-brief-photo/initial/app/`.

I used the fictional case **霧港山徑・夏季旅宿形象與人物紀錄第二輯—晨光篇（十二月交件）** and client **映島慢行旅宿股份有限公司・品牌策略與旅人故事團隊**, later edited to add **／林采玟**. The case note contained two paragraphs of scheduling and delivery instructions and was later extended. The feedback contained three substantial paragraphs covering shadow detail, sea mist, a title-safe area, a 4:5 crop, and a review deadline; a fourth paragraph was added through editing. These were ordinary working inputs, independent of the seed cases.

Three independent procedural image files were made specifically for this review: 1800×1200 JPEG, 900×1350 PNG, and 1440×960 JPEG. The actual files are in `evidence/v08/photo-plain-cold-18/inputs/`. The two formats and aspect ratios were both used in the exported delivery.

## Criterion ledger

| Criterion | Raw / 5 | Weighted / 10 | Observed basis |
|---|---:|---:|---|
| First impression | 5 | 10 | Immediate case, deadline, feedback and photo context; calm phone case list. |
| Composition | 5 | 10 | Stable master-detail layout and large useful photo area; original long inputs remain coherent on desktop. |
| Typography | 4 | 8 | Strong headings and paragraph treatment; operational phone metadata is 12 px and the photo-tab feedback summary becomes a dense block. |
| Color and material | 5 | 10 | Consistent warm paper/green palette, clear active selection, restrained feedback accent. |
| Distinctive identity | 4 | 8 | Recognizable working app; exported artifact loses its serif typographic signature. |
| Hierarchy | 4 | 8 | Useful date/feedback hierarchy; empty search visually promotes new-case creation over search recovery. |
| Task ergonomics | 4 | 8 | Complete photo, feedback and delivery flow; recovering a photo draft through the general feedback entry adds a detour. |
| Responsive and enlarged use | 4 | 8 | Reflow and controls remain operable; long identity/header packing wastes short-phone height. |
| Work continuity | 4 | 8 | Drafts, Undo, reload, tab reopen and backup transfer work; one rapid mutation/reload sequence retained old state. |
| Implementation and finish | 5 | 10 | Actual original downloads, offline standalone delivery, JSON transfer and keyboard operation succeeded. |
| **Total** | **44 / 50** | **88 / 100** | |

Every score of 5 has its specific observed strength and evidence in `criterion-ledger.json`. The other scores include an observed consequence rather than a speculative requirement.

## What was completed

### Case creation, editing and interruption

I entered the long case name, long client name, a date and multi-paragraph notes. Closing and reopening the new-case form retained all entered values. Reloading and reopening retained them again. The case was then saved.

I edited the client, moved the due date from December 19 to December 18, and extended the note. Closing and reopening the edit form retained these unsaved edits. After saving, the edited values were present after reload. Later, the desktop tab was actually closed and a new tab opened in the same browser context; the case still had its edited identity, progress and three photos.

Evidence: `06–10`, `22–24`, `55`, and operations `04`, `11`, `12`, `27`.

### Photos and real downloaded files

The app accepted all three independent files through its file picker. The photo viewer opened the selected JPEG and downloaded an original named `霧港山徑_旅宿露台晨光_橫幅最終選片_001.jpg`. The downloaded file was 83,987 bytes and decoded as a 1800×1200 JPEG.

Photo removal changed the count from three to two. Undo returned it to three. The removal message also communicated that already-prepared deliveries retain their files.

Evidence: `11-photos-uploaded.png`, `12-photo-open.png`, `56-photo-removed.png`, `57-photo-undo.png`, and `download-decode-results.json`.

### Customer feedback

The photo-viewer entry preselected the correct image. I entered three paragraphs, pressed Escape, and tried reopening through the general feedback entry. That entry was empty; an attempted save remained in the required empty form. Returning to the same photo's feedback entry recovered the full draft, including after reload. This is a recoverability/discoverability friction, not a loss of that draft.

I saved the feedback, edited it to append another paragraph, marked it handled, displayed handled items, and reopened it. In the dedicated feedback view the paragraph structure stayed readable.

A rapid sequence of reopening the feedback, changing the case to “待回饋”, and immediately reloading returned to the previous handled feedback and “修圖中” stage. Repeating the changes with 600 ms for each save to settle preserved them after reload. Both attempts remain in the log; there was no claim of an acknowledged-save failure.

Evidence: `14–24`; operation `08` preserves the empty-entry attempt, `09` records exact-path recovery, `11` records the rapid interruption, and `12` records the successful settled save.

### Delivery and standalone artifact

I created a delivery with a long title, three paragraphs of instructions, an example cloud URL, and two of the three uploaded photos. I unchecked the indoor image. Closing/reopening and reload retained the title, URL, paragraphs and the exact checked/unchecked selection.

The actual exported file is `evidence/v08/photo-plain-cold-18/downloads/delivery-page.html` (270,891 bytes). It was opened from disk in a new browser context with offline mode enabled. Both selected images rendered at their original natural dimensions:

| Image | Format | Natural size | Downloaded bytes |
|---|---|---:|---:|
| 霧港山徑_旅宿露台晨光_橫幅最終選片_001.jpg | JPEG | 1800×1200 | 83,987 |
| 霧港山徑_海岸散步人物_直幅_002.png | PNG | 900×1350 | 16,668 |

I clicked both “下載原檔” links in the standalone file. Both downloads decoded successfully. At 320 px the exported page had a document width of 320 px and no horizontal overflow. Its images used contained presentation, preserving the full compositions. I then marked the delivery as delivered in the working app.

Evidence: `26–32`, the actual HTML and image files under `downloads/`, and `download-decode-results.json`.

### Archive, search and backup transfer

Archiving the original case reduced the ongoing list from five cases to four and displayed Undo. Undo restored the case, and it remained restored after reload.

Searching an intentionally unmatched phrase produced a proper empty result, while searching the edited client name recovered the case. Date/recent sorting also operated. The empty search's large right pane promoted “新增案件”; the smaller left pane offered “清除搜尋”. This creates a visible priority conflict during search recovery.

The app exported a 1,822,680-byte JSON backup. I created a fresh browser context with touch enabled, opened the same app, used its import picker, and confirmed “匯入 5 件”. The transferred case contained the three photos, long feedback and delivery record. I downloaded the transferred original JPEG from that fresh phone context and re-exported a second JSON file. Both backups contain five projects, with photos, feedback and deliveries as project data.

Evidence: `33–42`, `downloads/photo-workspace-backup.json`, `downloads/roundtrip-backup.json`, and the decoded `roundtrip-` image.

## Responsive, text enlargement and real input

I inspected 1440×1000 desktop, 390×844 phone, 320×740 narrow phone, and 390×480 short phone. Screenshots include both full-page and viewport captures where the visible fold matters.

For enlargement, I independently collected the computed font size of **every DOM element before changing any of them**, then assigned each element exactly twice its own captured size as an absolute pixel value with an inline important declaration. Root font adjustment and page zoom were not used as substitutes.

| State | Elements captured | Elements exactly doubled | Document width after |
|---|---:|---:|---:|
| Desktop 1440×1000 | 155 | 155 | 1440 |
| Phone 390×844 | 189 | 189 | 390 |
| Phone 320×740 | 155 | 155 | 320 |
| Feedback dialog 390×480 | 174 | 174 | 390 |

The snapshots, individual before/after font sizes and bounds are in the four `*-fonts.json` files for captures `44`, `46`, `48` and `51`.

The enlarged 320 px feedback could be marked handled using an actual touch tap. At enlarged 390×480, the feedback textarea began below the visible dialog body. Tapping it scrolled the field into reach; I entered an additional paragraph, pressed Tab to Cancel, Tab to Save, and Enter. The new paragraph survived reload. The sticky dialog footer remained visible. This is a substantive enlarged-use strength.

The remaining layout defect is vertical: at normal 390 px, the long client name pushes the back button, client identity and case menu into separate rows. In the 390×480 viewport without a notification banner, the header and tabs consume nearly all the first screen. At doubled 320 px, the narrow client column and full title push the tabs below the initial viewport. No horizontal clipping was observed, and the tasks remained operable.

Touch measurements are in `39-phone-control-measures.json`. The date and stage controls are 36 px high; the photo reference is 30 px high and 12 px text. The tabs are approximately 39.7×47 px. These measurements describe the observed UI, not a blanket conformance score.

Actual desktop keyboard input also exercised the modal form sequence, Escape dismissal, and tab navigation: ArrowRight moved the active tab from feedback to delivery; Home selected photos. The focused tab has a visible rust outline in `54-keyboard-tab-focus.png`.

## Evidence, attempts and closure

The evidence folder contains 64 screenshots, text snapshots, font measurements, the original input files, actual downloads, the review driver and a chronological `operations.jsonl`. The 28 browser-operation attempts are retained. One harness-only error occurred when a measurement used an ambiguous `dialog` locator; it was corrected to `dialog[open]`, with the failed attempt preserved. An initial remote execution request used an absolute cwd and was rejected before execution; the relative cwd request succeeded. Neither is scored as an app defect.

No page or console errors were recorded by the instrumented desktop page. The fresh touch and standalone contexts were tested through visible operation, screenshots and actual files.

The exported-file context, touch context, original context and owned Chromium instance were closed. The review worker exited 0 and its output was drained. No existing server, including port 5840, was started, stopped or modified. The app was not edited.

**Decision:** I would adopt this app for the stated personal photography workflow. The remaining work is focused product refinement: improve the short-phone identity header, surface recoverable drafts consistently, make search recovery the primary empty-search action, and tighten save interruption behavior. The current operated result earns 88/100 and does not yet earn the world-class verdict.
