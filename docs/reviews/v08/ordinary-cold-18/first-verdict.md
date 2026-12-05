# Ordinary cold review 18 — phase 1 first verdict

**Frozen:** 2026-12-05T07:51:40.466Z  
**Browser observation window:** 2026-12-05 07:16:04–07:43:48 UTC  
**Reviewer:** ordinary-cold-18  
**Project/task:** local/productive-ui · ce323cf4a5114119a6fcb662bae28564

## Verdict

**I would adopt all four candidates. The coffee notebook meets a world-class standard within the operated scope; pottery, equipment lending and the homepage experience do not yet meet that standard.** The decisive differences are the continuity of an unfinished course and the way enlarged text affects real controls and records.

| Candidate | Score / 100 | Adopt | World-class in operated scope | Decisive observation |
|---|---:|---|---|---|
| A · 回甘 coffee notebook | 98 | Yes | Yes | Substantial draft, save/reload, archive/Undo, repeat-brew and real JSON round-trip all work. One enlarged long-title separator breaks awkwardly. |
| P · 土間 pottery classes | 94 | Yes | No | The saved class and enrolment flows work, but an unsaved course draft disappears after reload and enlarged schedule dates overlap times. |
| G · 借光 equipment lending | 95 | Yes | No | Draft recovery, complete and partial returns, Undo and backup round-trip work. At enlarged phone text the heading becomes a vertical stack and full date values are clipped. |
| HOME · homepage plus operated examples | 87 | Yes | No | Distinctive original work, real interactions and a reproduced 4→8 density gain. Enlarged linked interfaces have collisions and hidden actions; the document preview misformats ordinary Markdown. |

Scores use ten criteria from 0–5, multiplied by two. A 5 records an observed strength. Each deduction below identifies a visible consequence. Adoption means I would use the product for its stated job. World-class also requires the operated states to remain convincingly finished; an average score can stay high while a consequential state prevents that judgment.

The scores and first verdict are frozen before package/source comparison. The retrospective-link exposure described below is part of the provenance of this review.

## Method and operated scope

I used one captured Playwright/Chromium worker through WebCodex ll1 and separate private contexts for each candidate and import replay. All product changes happened through rendered controls. I used my own long names, substantial multi-paragraph content, ordinary keyboard input and native download/file-choice flows. I did not seed product storage or alter application code.

The viewport set was **1440×1000 desktop, 390×844 phone, 320×740 narrow phone and 390×480 short phone**. I also opened the homepage's actual Before and After workspace links at **1440×900** to check its displayed conversation count. For each enlarged-text condition I waited for fonts and layout, captured every element's own computed font size into a separate snapshot, and only then applied twice that size in absolute pixels. The operation covered `body, body *`, avoided inherited repeated scaling, and restored original inline values between conditions. Dialogs and menus were opened before their own snapshots where they were being inspected.

The four primary candidates and five working homepage examples have real image captures at all four normal and doubled-text viewport conditions. The evidence folder contains **211 PNG captures, 48 font-size snapshots and nine actual downloaded files** at the end of operation. Companion JSON captures retain rendered text, viewport/document dimensions and control rectangles. Exact browser actions, their results and all seven worker exceptions are in [actions.jsonl](../../../../evidence/v08/ordinary-cold-18/actions.jsonl) and [errors.jsonl](../../../../evidence/v08/ordinary-cold-18/errors.jsonl). The exceptions are classified later in this report; no page error or console error was captured.

The homepage scope includes Margin, Afterimage, Stillwork, Release queue and MEND, along with its installation entry and live comparison. Training Atlas, Squoosh and Kanso were opened from the real featured links and led to retrospective study/gallery pages. Their published claims were excluded from product scoring. No further study, source, README, review or verification links were followed.

## A — coffee notebook

The initial screen gives a person a useful place to begin immediately: a quiet list of cups, an obvious selected note, a recipe and one primary action. It feels like a personal notebook, with enough structure to make previous cups useful again.

I entered **“哥倫比亞薇拉高山小農・橙花蜜處理限量批次，冬日午后慢慢喝”**, a two-paragraph sensory note about orange blossom, honey, peach and tea, a custom flavour, a four-star rating and a favourite mark. Optional recipe details included 20 g coffee, 320 g water, 91°C, 3:10, a long roaster name, grinder setting and a substantial pouring sequence.

“先放著” retained this draft across reload. Reopening recovered the entered fields; saving with the keyboard and reloading retained the full note and selected record. Archive and the visible recovery action restored the record. The actual exported JSON imported into a separate fresh private context as seven notes, retaining the new content without duplicating the six demonstration notes. Search found my own tasting text, method filtering and sorting worked, and an impossible search led to an appropriate empty state.

“照這杯再沖” made a useful new tasting from the recipe while clearing the new cup's rating and feelings. The enlarged 390×480 editor retained its footer actions; Tab and Enter saved an additional line, which remained after reload.

The deduction is visible at doubled desktop text: the separator in my long title stands alone on a line. It creates excess vertical space, but the notebook's practical workflows remain clear and reachable. Evidence: [saved long note](../../../../evidence/v08/ordinary-cold-18/A-saved-reloaded-1440.png), [enlarged title](../../../../evidence/v08/ordinary-cold-18/A-1440x1000-text200.png), [actual import replay](../../../../evidence/v08/ordinary-cold-18/A-import-reloaded.png), [short enlarged keyboard save](../../../../evidence/v08/ordinary-cold-18/A-short-text200-keyboard-submit.png).

## P — pottery classes

The date-led class list and roster communicate capacity and attendance without setup instructions. The domain-specific behaviour is strong: with a capacity of two, my third enrolment became the first waitlisted student automatically; cancellation exposed promotion, and promotion updated the count correctly.

My course was **“冬日手捏陶：為家人做一組有蓋的早餐碗與旅行茶杯”**, scheduled for 12 December, 13:00–16:30, with substantial preparation and accessibility notes. The draft survived Escape and reopening within the same page. After closing and reloading, the new-course fields were blank. I had to re-enter the title, schedule, capacity and notes. The later completed course survived reload.

The first student, **“歐陽安娜・週末親子陶藝研究社”**, had a long note about travel, seating and colour preferences. I added 林以晴 and 張若水, cancelled the first enrolment, used Undo, then later cancelled 林以晴 and promoted 張若水. Those states remained intelligible. Deleting the whole course produced a confirmation with the actual enrolment counts, and Undo restored the course and its roster. Search by the long student name worked, an empty search was recoverable, and January's empty month was a coherent state.

The actual JSON backup imported into another private context and survived reload. The exported class CSV contained the long course/student strings, notes and the relevant confirmed/waitlist status. At 390×480 with enlarged text, I edited the student's note and saved it with Tab and Enter.

The new-course draft loss is the main continuity deduction. Enlarged desktop text introduces a second, visible issue: day numbers and start times collide in the left schedule. The short enlarged roster menu also reaches below the initial viewport; I do not claim that its offscreen action is permanently unreachable. Evidence: [same-page draft](../../../../evidence/v08/ordinary-cold-18/P-reopened-after-escape.png), [blank fields after reload](../../../../evidence/v08/ordinary-cold-18/P-reload-lost-course-draft.png), [saved course after reload](../../../../evidence/v08/ordinary-cold-18/P-course-reload.png), [date/time collision](../../../../evidence/v08/ordinary-cold-18/P-1440x1000-text200.png), [restored course](../../../../evidence/v08/ordinary-cold-18/P-course-delete-undo.png).

## G — equipment lending

The initial empty state is friendly and concrete. Adding an item inside a new loan removes a likely first-use obstacle: a person can record the loan in front of them without first building a separate inventory.

I lent **“Sony α7 IV 全片幅相機＋SmallRig 兔籠與原廠雙電池套件”** to **“陳沐光・城市影像研究小組週末紀錄片專案”** and entered two paragraphs covering batteries, charger, memory card, an existing scratch and the return arrangement. Closing and reloading retained the loan draft. Keyboard saving, reload and editing the return date all preserved the entered content.

Recording the whole item as returned produced a completed state and a visible Undo action. Undo restored the outstanding loan with its edited due date. The actual downloaded JSON imported into a fresh private context and reproduced the camera, borrower, notes and loan.

I then added a long-named Sigma lens and Manfrotto tripod, lent both to a second borrower and returned only the lens. The remaining loan and history correctly showed one of two items returned, leaving the tripod outstanding. This is a particularly useful observed strength: the product models what actually happens when parts of a kit come back at different times.

At normal phone sizes the long names wrap naturally. At 320 px with doubled text, however, “器材在誰手上？” stays beside the search/new-loan controls and collapses to one Chinese character per line, moving the first record hundreds of pixels down. In the enlarged short editor the two date controls stay side by side and clip their values. Keyboard completion still works, but these operated states do not have world-class finish. Evidence: [return recovery](../../../../evidence/v08/ordinary-cold-18/G-return-undo.png), [backup replay](../../../../evidence/v08/ordinary-cold-18/G-import-reloaded.png), [partial return](../../../../evidence/v08/ordinary-cold-18/G-partial-return-result.png), [vertical heading](../../../../evidence/v08/ordinary-cold-18/G-320x740-text200.png), [clipped dates](../../../../evidence/v08/ordinary-cold-18/G-short-edit-text200.png).

## HOME — entry, comparison and linked products

The homepage's original book-cover hero and editorial headline give it a distinctive first impression. The three hero selectors visibly change the product, and the installation command is a real copy action. I opened How to use, then copied the command again with the keyboard at enlarged 320 px text. The clipboard contained exactly:

```text
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

The live Inbox, Editor and Analytics comparison controls work. I followed the actual Before and After workspace links at 1440×900: the Before view displayed four complete conversation rows, and After displayed eight. The row rectangles and screenshots agree. Analytics changed to seven days, switched to Table and produced an actual CSV, preserving the missing observation as empty data. Evidence: [four complete rows](../../../../evidence/v08/ordinary-cold-18/HOME-claim-before-1440x900.png), [eight complete rows](../../../../evidence/v08/ordinary-cold-18/HOME-claim-after-1440x900.png), [keyboard copy](../../../../evidence/v08/ordinary-cold-18/HOME-copy-keyboard-text200.png), [analytics export state](../../../../evidence/v08/ordinary-cold-18/HOME-analytics-table-export.png).

### Margin

I opened the book details, saved Rooms for Looking and A Field Guide to Elsewhere, reviewed the list, removed a book, used immediate Undo, re-added a book through the shelves and reloaded. The saved list and the selected reading-list view survived an actual gallery round-trip. The book dialog kept its sticky action available at 390×480 with doubled text; keyboard Next and removal worked.

The desktop enlarged reading-list header has a concrete collision: “02 books” overlaps “Review list”. On narrow screens the ordinary list remains attractive and legible. An earlier attempted Undo happened after its transient notification had expired; immediate Undo and re-adding through the normal product both succeeded.

### Afterimage

I added The Shape of Everyday and Letters in Motion. My day showed their exact 11:40–12:10, 30-minute overlap and offered direct choices for which to keep. Keeping Letters produced a one-film, 55-minute plan without the overlap. Reload, removal/Undo and a gallery round-trip preserved the chosen film. The short enlarged detail dialog retained its action and could be operated with the keyboard.

At doubled phone text the large wordmark is clipped, and the venue line crosses the tagline. These visible collisions undermine an otherwise strong visual identity.

### Stillwork

A substantial two-paragraph reply survived reload before sending. Ctrl+Enter sent it; archiving and Undo restored the conversation. I created my own long-titled weekend field-trip document with more than 100 words, saved it with Ctrl+S, reloaded, added another paragraph at doubled short-phone text and saved again. The entered title and text persisted.

Preview changes the intended structure of this ordinary input:

```markdown
# Saturday plan
Meet outside the old station at 9:30.
```

The following paragraph appears in the heading's bold type rather than as body text. The actual saved source text remains correct. At enlarged phone text, the Documents count wraps out of the fixed header, and New/Save extend past the right edge. Ctrl+S remains usable, but the visible Save action is no longer reliably in view. Evidence: [actual preview](../../../../evidence/v08/ordinary-cold-18/STILLWORK-short-preview.png), [short enlarged editor](../../../../evidence/v08/ordinary-cold-18/STILLWORK-short-detail-text200.png).

### Release queue

Assignment to Mina survived reload. Archive and Undo worked, and both the current CSV and original five-column CSV downloaded. At enlarged short-phone text I used the keyboard to choose Nora; reload retained that selection. The phone detail view reflows usefully. On the doubled desktop, however, IDs collide with titles and the status and owner columns overlap.

### MEND

I renamed a session to **“Small kitchen companions — repair, test and label kettles, toasters and coffee grinders for our neighbours”**, entered a long workbench name and two paragraphs of handover notes. Closing and reloading produced a visible Resume entry and retained the whole draft. The suggested move to 11:30–12:45 removed the relevant volunteer overlap. Save and reload preserved the new session, reducing the overlap count from two to one.

The actual HTML and CSV exports contained the long session and notes; I opened the downloaded HTML in a separate private context and inspected its rendered schedule. Print schedule fired the browser's beforeprint event. At enlarged short-phone text I added a further note with the keyboard, saved, reloaded and used Undo; the previous note was restored. The dialog footer remains effective. On the enlarged desktop, time values overlap session names in the fixed columns.

### Mixed link destinations

The Training Atlas link under “More working products” leads to a screenshot/evidence case gallery. Kanso is also a case gallery; the Squoosh link leads to a retrospective study page. That creates an ordinary discovery interruption for someone who is trying the featured products. I kept their content out of the scores and stopped following their retrospective material.

## Criterion ledger

The table below preserves every criterion decision. The accompanying [criterion-ledger.json](criterion-ledger.json) retains all supporting screenshot/action paths for each row.

### A · 回甘 — personal coffee notebook

| Criterion | Score / 5 | Observed strength | Visible consequence behind deduction |
|---|---:|---|---|
| First impression | 5 | The warm paper, dark green selection, rust primary action and visible coffee notes make the purpose immediately clear. | Full score supported by the observed strength. |
| Composition | 5 | The desktop list/detail relation becomes a usable one-pane phone flow; recipe details remain grouped beside the tasting record. | Full score supported by the observed strength. |
| Typography | 4 | CJK serif titles and restrained metadata make long tasting notes easy to scan at normal size. | At independently doubled text on desktop, the middle dot in my long coffee name occupies a whole line, creating an avoidable gap and pushing the recipe lower. |
| Assets / character | 5 | The cup mark and illustrated V60 give the notebook its own quiet character and identify the brew method without visual clutter. | Full score supported by the observed strength. |
| Finish across states | 5 | Draft, saved, empty search, archive feedback, repeat-brew and import states remain visually complete. | Full score supported by the observed strength. |
| Discovery / completion | 5 | A short tasting form expands into the optional recipe; search found my own notes and repeat-brew preserved the useful recipe while starting a new tasting. | Full score supported by the observed strength. |
| Continuity / control | 5 | The draft survived reload; saved selection, archive/Undo and actual JSON export into a fresh private context all retained my long content. | Full score supported by the observed strength. |
| Responsive / accessibility | 5 | At 320 px and the 390×480 short viewport, the menus and editor remained usable; Tab navigation and Enter saved the enlarged-text edit, which survived reload. | Full score supported by the observed strength. |
| Frontend behavior | 5 | Search, method filter, sort, archive recovery, repeat-brew and the real backup round-trip behaved consistently, with no captured application error. | Full score supported by the observed strength. |
| Fit to brief | 5 | The product supports the actual habit: remember a cup, preserve sensory notes and a recipe, mark a favourite, and brew it again. | Full score supported by the observed strength. |

### P · 土間 — pottery classes and enrolments

| Criterion | Score / 5 | Observed strength | Visible consequence behind deduction |
|---|---:|---|---|
| First impression | 5 | The month, class list, seat count and roster immediately explain the organiser's job. | Full score supported by the observed strength. |
| Composition | 5 | Date-led navigation and the roster share the desktop; phone cards preserve full student names, phone numbers and substantial notes. | Full score supported by the observed strength. |
| Typography | 4.5 | Strong course titles and measured metadata establish clear hierarchy. | At desktop 200% text, left-list day numbers collide with start times; a person has to disentangle characters to read the schedule. |
| Assets / character | 5 | The bowl mark, earthy accent, serif course titles and restrained schedule framing make the tool feel appropriate to a pottery studio. | Full score supported by the observed strength. |
| Finish across states | 5 | Full class, waitlist, cancellation, promotion, empty month, delete confirmation and Undo are all clear and deliberate states. | Full score supported by the observed strength. |
| Discovery / completion | 5 | A capacity of two automatically placed the third applicant on the waitlist; cancellation made promotion available, and course/student searches and roster export were discoverable. | Full score supported by the observed strength. |
| Continuity / control | 3.5 | Saved courses, admissions, cancellation/Undo, course deletion/Undo and exported-data import preserved the entered information. | A substantial new-course draft survived closing and reopening within the page, then became blank after reload. I had to type the entire title, schedule and notes again. |
| Responsive / accessibility | 4 | Normal 390/320/short layouts work, and the enlarged short enrolment editor could be completed using Tab and Enter. | The independently enlarged desktop schedule retains a narrow date column, so date and time overlap rather than reflow. The enlarged short roster menu also extends below the first viewport. |
| Frontend behavior | 5 | Seat counts, automatic waitlist ordering, cancellation, promotion, deleted-course recovery and the actual CSV/JSON outputs agreed with the operated state; no captured application error. | Full score supported by the observed strength. |
| Fit to brief | 5 | The core class workflow is complete: schedule a class, record students and their individual needs, manage capacity, recover a mistake and take the roster away. | Full score supported by the observed strength. |

### G · 借光 — equipment lending and returns

| Criterion | Score / 5 | Observed strength | Visible consequence behind deduction |
|---|---:|---|---|
| First impression | 5 | The camera illustration, direct empty-state prompt and one obvious New loan action make a first loan approachable. | Full score supported by the observed strength. |
| Composition | 4 | Normal desktop and phone layouts keep borrower, item and return actions together. | At 320 px with doubled text, the heading is squeezed beside search and New loan into one Chinese character per line, delaying the first loan card by hundreds of pixels. |
| Typography | 4.5 | Long camera, borrower and accessory names wrap legibly in saved cards. | In the enlarged short editor the side-by-side date inputs clip their date text, so the full entered dates cannot be read at once. |
| Assets / character | 5 | The shutter-style identity and camera illustration make the product recognisable while the status vocabulary stays quiet and practical. | Full score supported by the observed strength. |
| Finish across states | 5 | Empty, draft, active, completely returned, partially returned and history states retain clear actions and explanations. | Full score supported by the observed strength. |
| Discovery / completion | 5 | New equipment can be added inside a loan; return checkboxes make a two-item partial return easy to complete without inventing separate loans. | Full score supported by the observed strength. |
| Continuity / control | 5 | The loan draft, later edit and selected loan survived reload; return Undo and import of the actual downloaded backup restored the intended state. | Full score supported by the observed strength. |
| Responsive / accessibility | 4 | Normal narrow screens and keyboard saving work, including the 390×480 editor. | The 320 px enlarged heading consumes excessive height, and the short enlarged editor clips date values. The user must scroll past avoidable heading height and work with partially visible dates. |
| Frontend behavior | 5 | A two-item loan correctly recorded only the selected lens as returned while leaving the tripod outstanding; history and exported/imported state agreed, with no captured application error. | Full score supported by the observed strength. |
| Fit to brief | 5 | The product covers the practical lending loop: who has an item, when it is due, which accessories went with it and which individual items came back. | Full score supported by the observed strength. |

### HOME · Productive UI homepage and operated working examples

| Criterion | Score / 5 | Observed strength | Visible consequence behind deduction |
|---|---:|---|---|
| First impression | 5 | The editorial headline and original book-cover hero show a confident visual identity; the install command is directly available and the featured product changes visibly. | Full score supported by the observed strength. |
| Composition | 4.5 | The normal landing hierarchy moves naturally from hero to examples and the interactive comparison. | In the operated Margin reading list at desktop doubled text, the book count overlaps the Review list action; their separate meanings become visually entangled. |
| Typography | 4.5 | Normal-size book and film pages use distinctive, readable type that gives each product character. | Afterimage's doubled-text masthead is cut off, and the venue line overlaps the tagline on narrow phones. |
| Assets / character | 5 | Original book covers, film illustrations and product-specific identities carry into the actual linked interfaces, rather than ending at the homepage hero. | Full score supported by the observed strength. |
| Finish across states | 3.5 | Book removal/Undo, film overlap resolution, workspace replies, queue recovery and café drafts have real completed states. | The workspace's Preview renders the paragraph after a Markdown heading as part of the same heading; enlarged headers, counts and controls also lose their finished arrangement across multiple examples. |
| Discovery / completion | 4 | The copy action and installation guide are usable; the three hero products and the comparison tabs lead to functioning interactions. | The Training Atlas card sits under More working products but lands on a retrospective screenshot/evidence gallery. Squoosh and Kanso also lead to study pages, interrupting an ordinary attempt to try the featured product. |
| Continuity / control | 5 | Margin preserves the reading list through a gallery round-trip; Afterimage preserves the plan; Stillwork retains draft replies and saved documents; MEND retains a substantial draft and supports Undo after reload. | Full score supported by the observed strength. |
| Responsive / accessibility | 3 | Normal phone layouts are useful, and book/film/café dialog footers keep their actions available at enlarged text. | At doubled text the homepage reaches 338 px width in a 320 px viewport; Stillwork pushes New/Save beyond the edge, and desktop Queue and MEND columns overlap. These are direct reading and control-access failures. |
| Frontend behavior | 4 | The homepage's 4→8 complete-conversation claim reproduces at 1440×900; real analytics, release and café exports contain the operated state, and the copied install command is exact. | The saved Markdown text previews with the following paragraph absorbed into its heading, visibly changing the intended hierarchy. |
| Fit to brief | 5 | An ordinary visitor can recognise the products, try real tasks, inspect a direct comparison and copy the installation entry; the examples demonstrate work beyond static promotional images. | Full score supported by the observed strength. |

## Actual downloaded files

All files below were emitted by the visible product actions. The A/P/G backups were then selected through the products' file choosers in separate fresh private contexts.

| Product / output | Actual bytes | Evidence file |
|---|---:|---|
| Coffee JSON backup | 5,805 | [Coffee backup](../../../../evidence/v08/ordinary-cold-18/A-export-aftertaste-2026-12-05.json) |
| Pottery JSON backup | 7,714 | [Pottery backup](../../../../evidence/v08/ordinary-cold-18/P-export-土間-課程資料-2026-12-05.json) |
| Gear JSON backup | 1,068 | [Gear backup](../../../../evidence/v08/ordinary-cold-18/G-export-jieguang-backup-2026-12-05.json) |
| Pottery course roster CSV | 961 | [Course roster](../../../../evidence/v08/ordinary-cold-18/P-roster-2026-12-12-冬日手捏陶：為家人做一組有蓋的早餐碗與旅行茶杯-名單.csv) |
| Stillwork seven-day analytics CSV | 185 | [Analytics CSV](../../../../evidence/v08/ordinary-cold-18/HOME-analytics-stillwork-demo-7-days.csv) |
| Release queue current CSV | 845 | [Release CSV](../../../../evidence/v08/ordinary-cold-18/QUEUE-releases.csv) |
| Release queue original CSV | 504 | [Original release CSV](../../../../evidence/v08/ordinary-cold-18/QUEUE-original-releases.csv) |
| MEND HTML schedule | 2,990 | [HTML schedule](../../../../evidence/v08/ordinary-cold-18/MEND-mend-saturday-rota.html) |
| MEND CSV schedule | 1,588 | [Schedule CSV](../../../../evidence/v08/ordinary-cold-18/MEND-mend-saturday-rota.csv) |

The files record the state at each export time. Later keyboard edits or later cancellation/promotion do not retroactively change an earlier download. Exact events, names, completion results and selected file contents are in [downloads.jsonl](../../../../evidence/v08/ordinary-cold-18/downloads.jsonl) and [download-results.jsonl](../../../../evidence/v08/ordinary-cold-18/download-results.jsonl).

## Provenance and interpretation

The operational WebCodex skill and root AGENTS instructions were read. Candidate packages, application source, README files and source/evidence links were not opened before this freeze.

There was one explicit contamination event from following the homepage's own featured links. During **07:37:45.769–07:37:52.605 UTC**, the worker opened `/cases/?case=atlas&mode=after`, `/studies/squoosh/` and `/cases/?case=kanso&mode=after`. The returned rendered accessibility snapshot exposed Atlas iteration notes and this unrelated prior-verdict sentence:

> Iteration18 repairs review15 with matched journal, completed-record, feedback and recovery states; the original86-point verdict remains attached to iteration17.

Squoosh's rendered page also exposed retrospective 44 px, 25/25 and export-result claims. I followed no further source, README, review or verification links. Kanso's snapshot was captured in the worker output, but the remaining retrospective text was suppressed from the model-facing read once the nature of those destinations was clear. A/P/G, the homepage's three hero products and the live comparison had already been operated before this event. These retrospective claims are excluded from the criterion evidence. The event is retained in the original action log and in [provenance.json](provenance.json).

The parent later sent a neutral notice that the five HOME UI files remained unchanged during phase 1, while lower case-gallery data was updated after this observation. This verdict retains the original routes, timestamps and exposed version; it does not substitute the later gallery content.

Seven exceptions in the worker log were reviewer harness issues: an ambiguous summary locator; trying to search a pottery list while in its phone detail view; an incorrect Stillwork link-name pattern; an expired Margin Undo notification; a JavaScript parenthesis typo; using a Map accessor on a plain object; and looking for MEND's former Edit label after it correctly changed to Resume. Each was resolved from the current visible state. None is counted as an application error.

Two screenshots require careful interpretation. `G-return-editor.png` was captured during the opening animation and is not evidence of an invisible dialog; later settled return captures show it correctly. `P-saved-reloaded-1440.png` followed the first empty submission after the lost draft and is not proof that the new course had been saved; `P-created-course.png` and `P-course-reload.png` show the successfully re-entered course.

No product files were edited, no commit was made and the existing static service at port 5840 was left running. Owned browser contexts and the captured worker are closed at handoff. Package/source comparison is deferred to a separate phase, per the parent's handoff instruction.
