# Independent first verdict — ordinary-cold-19

## Decision

| Product | Score | Would I adopt it? | Is the operated scope world-class? |
|---|---:|---|---|
| A | 94/100 | Yes | Yes |
| P | 92/100 | Yes | Yes |
| G | 93/100 | Yes | Yes |
| HOME | 89/100 | Yes | No |

A, P and G deliver unusually complete local workflows in the exact current versions reviewed. HOME is a strong showcase with functioning linked products; its phone navigation and long-title editor behavior keep the combined operated delivery below the world-class threshold in the predeclared rubric.

“Adopt” means I would use the actual local workflow encountered: A as a coffee notebook, P for a small studio's classes and registrations, G for personal gear loans, and HOME as a gallery and usable demonstration workspace. The world-class answers apply to those operated scopes and to the versions listed below.

## What was judged

- **A:** current-input/new-product/refinement-8.
- **P:** plain-brief-pottery/refinement-3.
- **G:** plain-brief-gear/refinement-2.
- **HOME:** the served homepage and its actual observed links to Stillwork, Margin, Afterimage/Festival, Release Queue and MEND.

The rubric in rubric.md was written before target navigation. The first verdict was formed from rendered pages, own synthetic work, screenshots, browser-observed state and real downloads. Product implementation, previous verdicts and historical delivery explanations were excluded from this phase. No source assessment was started.

## Rubric and scores

| Criterion | Maximum | A | P | G | HOME |
|---|---:|---:|---:|---:|---:|
| Visual first impression and composition | 14 | 13 | 10 | 13 | 13 |
| Typography and color | 12 | 11 | 11 | 11 | 11 |
| Distinctive identity | 10 | 9 | 8 | 8 | 9 |
| Hierarchy and information architecture | 12 | 12 | 12 | 11 | 10 |
| Interaction ergonomics | 18 | 17 | 18 | 16 | 15 |
| Responsive and enlarged-text behavior | 14 | 12 | 13 | 14 | 11 |
| Authored content and state continuity | 14 | 14 | 14 | 14 | 14 |
| Finished craft | 6 | 6 | 6 | 6 | 6 |

World-class required at least 90/100 and no major unresolved task, continuity or accessibility failure. Exact deductions are recorded below and in criterion-ledger.json. Visual and identity judgments are reviewer judgments anchored to the named screenshots, rather than pass/fail assertions derived from DOM geometry.

## A — 回甘 Coffee Notes: 94/100

**Would I adopt it? Yes. Is its operated scope world-class? Yes.**

Local personal coffee notebook, including authored notes, recipe data, archive/Undo and backup roundtrip.

### Visual first impression and composition: 13/14

The divided notebook, green selection and brewer illustration create a composed, useful desktop page.

- **−1:** The selected-note preamble is generous enough that the short tasting paragraph starts around mid-screen; the title/illustration region has more weight than the writing itself.

Evidence: `evidence/v08/ordinary-cold-19/A-desktop-initial.png`, `evidence/v08/ordinary-cold-19/A-desktop-editor.png`.

### Typography and color: 11/12

Warm paper, forest green and terracotta work together; the main Chinese title and tasting text are strong.

- **−1:** Small muted date, filter and recipe metadata are less comfortable to scan than the main reading text.

Evidence: `evidence/v08/ordinary-cold-19/A-desktop-initial.png`.

### Distinctive identity: 9/10

The Chinese name, cup mark, tasting vocabulary and brewer drawing give it an identifiable coffee-notebook character.

- **−1:** The warm editorial serif treatment is familiar; the identity is coherent rather than unusually original.

Evidence: `evidence/v08/ordinary-cold-19/A-desktop-initial.png`.

### Hierarchy and information architecture: 12/12

New note, selected cup, taste, favorite and brew recipe have clear priorities; optional recipe fields stay in a disclosure.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/A-desktop-initial.png`, `evidence/v08/ordinary-cold-19/A-short-active.png`.

### Interaction ergonomics: 17/18

Create, custom flavor, keyboard Tab, save, correction, archive and Undo all completed.

- **−1:** Opening an existing saved cup for inspection and closing the unchanged editor leaves a draft and changes the primary entry to 繼續記錄. It adds a cleanup step before a genuinely new note.

Evidence: `evidence/v08/ordinary-cold-19/A-archive.png`, `evidence/v08/ordinary-cold-19/A-data-menu.png`, `evidence/v08/ordinary-cold-19/operations.jsonl`.

### Responsive and enlarged-text behavior: 12/14

The active form remained operable at all four sizes. The phone text2x form saved successfully with no page-width overflow.

- **−1:** At text2x the custom-flavor 加入 action wraps into a vertical two-character label.
- **−1:** At 320px, the optional origin and roaster fields remain a narrow two-column pair; the authored bilingual values are heavily cropped inside their single-line inputs.

Evidence: `evidence/v08/ordinary-cold-19/A-narrow-active.png`, `evidence/v08/ordinary-cold-19/A-short-active.png`, `evidence/v08/ordinary-cold-19/A-phone-text2x-active.png`, `evidence/v08/ordinary-cold-19/A-active-text2x.json`.

### Authored content and state continuity: 14/14

Substantial bilingual paragraphs, blank lines, custom flavor, recipe and correction survived save/reload/reopen. A real JSON download imported into a fresh context with the corrected note exactly equal to the authored value.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/A-import-reopened.png`, `evidence/v08/ordinary-cold-19/A-notes-export.json`, `evidence/v08/ordinary-cold-19/operations.jsonl`.

### Finished craft: 6/6

The operated controls are complete, recovery is clear, and form footers stay usable in short windows.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/A-phone-text2x-active.png`, `evidence/v08/ordinary-cold-19/A-import-reopened.png`.

## P — 土間 Pottery Classes: 92/100

**Would I adopt it? Yes. Is its operated scope world-class? Yes.**

Local studio class and registration management, including one-seat waitlist, cancellation, promotion, Undo and backup roundtrip.

### Visual first impression and composition: 10/14

The date-led class list, capacity states and restrained white detail panel make ordinary sessions easy to read.

- **−4:** One substantial attendee note expands its table row to roughly 430 visible pixels. The name and phone sit vertically in the middle of that row, separated from the beginning of the note, and the waiting list is pushed to the bottom of the viewport. Long authored notes need a compact disclosure or a deliberately structured detail presentation.

Evidence: `evidence/v08/ordinary-cold-19/P-desktop-initial.png`, `evidence/v08/ordinary-cold-19/P-registration-menu.png`.

### Typography and color: 11/12

Status color and the selected green class are clear; Chinese class titles have an appropriate editorial tone.

- **−1:** Date/year, ordinal and supporting metadata use a small, muted tier that is weaker than the main table reading experience.

Evidence: `evidence/v08/ordinary-cold-19/P-desktop-initial.png`.

### Distinctive identity: 8/10

The bowl mark and warm restrained palette suit a small pottery studio.

- **−2:** Most of the working view is a conventional master/detail administration table; the pottery character is concentrated in the brand rather than carried deeply into the product's working surfaces.

Evidence: `evidence/v08/ordinary-cold-19/P-desktop-initial.png`.

### Hierarchy and information architecture: 12/12

Dates, class times, capacity, registrations and waiting-list position are explicit. Cancellation exposes the available-seat/promotion action in the appropriate context.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/P-desktop-initial.png`, `evidence/v08/ordinary-cold-19/P-cancel-confirm.png`, `evidence/v08/ordinary-cold-19/P-promoted.png`.

### Interaction ergonomics: 18/18

Class creation, field Tab, registration, correction, cancellation, Undo, waitlist promotion and Undo all completed. The two failed edit probes were incorrect automation roles; the page correctly exposes those actions as menuitems.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/P-promoted.png`, `evidence/v08/ordinary-cold-19/P-data-menu.png`, `evidence/v08/ordinary-cold-19/operations.jsonl`.

### Responsive and enlarged-text behavior: 13/14

Narrow and short forms preserve an accessible fixed footer. A text2x registration was submitted successfully.

- **−1:** The long class-context sentence in the text2x registration dialog consumes about six lines before the first input, making the small-screen task more scroll-heavy than necessary.

Evidence: `evidence/v08/ordinary-cold-19/P-narrow-class-editor.png`, `evidence/v08/ordinary-cold-19/P-short-class-editor.png`, `evidence/v08/ordinary-cold-19/P-phone-text2x-registration.png`, `evidence/v08/ordinary-cold-19/P-registration-text2x.json`.

### Authored content and state continuity: 14/14

Authored bilingual class/attendee data persisted; corrected attendee notes survived cancellation/Undo. Real backup import into a fresh context restored the corrected text exactly.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/P-import-reopened.png`, `evidence/v08/ordinary-cold-19/P-course-backup.json`, `evidence/v08/ordinary-cold-19/operations.jsonl`.

### Finished craft: 6/6

Capacity and queue feedback are explicit, phone values are formatted, recovery is usable, and the operated task states are complete.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/P-short-class-editor.png`, `evidence/v08/ordinary-cold-19/P-import-reopened.png`.

## G — 借光 Gear Loan Book: 93/100

**Would I adopt it? Yes. Is its operated scope world-class? Yes.**

Local personal gear lending, including inline inventory creation, loan correction, return/Undo and backup roundtrip.

### Visual first impression and composition: 13/14

The empty state, modest camera illustration and three-part loan table are calm and easy to parse.

- **−1:** The large framed empty-state panel has little informational density; the composition becomes more utilitarian and less authored once actual loan rows replace it.

Evidence: `evidence/v08/ordinary-cold-19/G-desktop-initial.png`, `evidence/v08/ordinary-cold-19/G-desktop-own-loan.png`.

### Typography and color: 11/12

Strong item and borrower names, dark green actions and a warm neutral ground support practical use.

- **−1:** Small pale table headings and supporting date/count text are less comfortable than the principal item text.

Evidence: `evidence/v08/ordinary-cold-19/G-desktop-own-loan.png`.

### Distinctive identity: 8/10

The name, shutter mark, yellow accent and camera illustration establish a recognizable small product.

- **−2:** The populated working canvas uses a familiar neutral table vocabulary; most of the specific identity lives in the header and empty-state illustration.

Evidence: `evidence/v08/ordinary-cold-19/G-desktop-initial.png`, `evidence/v08/ordinary-cold-19/G-desktop-own-loan.png`.

### Hierarchy and information architecture: 11/12

Who has the item, the due date and Return are prominent.

- **−1:** The gear name is the entry to the full loan and substantial notes, but it looks much like the adjacent bold borrower label. A first-time user has little visible indication that this title opens the record.

Evidence: `evidence/v08/ordinary-cold-19/G-desktop-own-loan.png`, `evidence/v08/ordinary-cold-19/G-own-detail.png`.

### Interaction ergonomics: 16/18

Inline new-gear creation, loan save, correction, return and Undo worked.

- **−2:** Opening and closing an unchanged existing-loan editor creates a retained draft and replaces 新增借出 with 繼續填寫. The single primary route then returns to the old record until the user discards that draft.

Evidence: `evidence/v08/ordinary-cold-19/G-return-dialog.png`, `evidence/v08/ordinary-cold-19/G-returned.png`, `evidence/v08/ordinary-cold-19/operations.jsonl`.

### Responsive and enlarged-text behavior: 14/14

All requested viewports preserve the active form and its footer. The selected long gear name wraps, the form scrolls, and the exact text2x edit was saved without page-width overflow.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/G-short-active.png`, `evidence/v08/ordinary-cold-19/G-narrow-active.png`, `evidence/v08/ordinary-cold-19/G-phone-text2x-edit.png`, `evidence/v08/ordinary-cold-19/G-edit-text2x.json`.

### Authored content and state continuity: 14/14

The own long title, borrower, bilingual prose and correction survived reload, return/Undo and a real backup import into a new private context with exact corrected-note equality.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/G-import-reopened.png`, `evidence/v08/ordinary-cold-19/G-loan-backup.json`, `evidence/v08/ordinary-cold-19/operations.jsonl`.

### Finished craft: 6/6

The return checklist and explicit local-backup flow are finished and comprehensible.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/G-return-dialog.png`, `evidence/v08/ordinary-cold-19/G-import-reopened.png`.

## HOME — Productive UI home and linked working scope: 89/100

**Would I adopt it? Yes. Is its operated scope world-class? No.**

Homepage, Stillwork inbox/editor, Margin, Afterimage/Festival, Release Queue and MEND.

### Visual first impression and composition: 13/14

The homepage, Margin and Afterimage have strong large-scale composition and authored visual material.

- **−1:** The more utilitarian linked surfaces, especially Release Queue's full-page single-record view, have less deliberate balance and context than the editorial showcase surfaces.

Evidence: `evidence/v08/ordinary-cold-19/HOME-desktop-initial.png`, `evidence/v08/ordinary-cold-19/HOME-margin-desktop.png`, `evidence/v08/ordinary-cold-19/HOME-festival-desktop.png`, `evidence/v08/ordinary-cold-19/HOME-release-editor.png`.

### Typography and color: 11/12

The display typography and contrasting product palettes are strong and readable.

- **−1:** Stillwork's bottom word-count/format metadata and Release Queue's supporting text use a noticeably small, muted tier beside otherwise comfortable content.

Evidence: `evidence/v08/ordinary-cold-19/HOME-desktop-initial.png`, `evidence/v08/ordinary-cold-19/HOME-stillwork-short-active-corrected.png`, `evidence/v08/ordinary-cold-19/HOME-release-desktop.png`.

### Distinctive identity: 9/10

Margin and Afterimage are distinct, authored products; MEND also has a coherent practical identity.

- **−1:** Stillwork and Release Queue are visually more generic than the homepage's strongest showcase work, so the operated collection does not sustain one consistently exceptional level of identity.

Evidence: `evidence/v08/ordinary-cold-19/HOME-margin-desktop.png`, `evidence/v08/ordinary-cold-19/HOME-festival-desktop.png`, `evidence/v08/ordinary-cold-19/HOME-stillwork-desktop.png`, `evidence/v08/ordinary-cold-19/HOME-release-desktop.png`.

### Hierarchy and information architecture: 10/12

The homepage communicates its purpose, offers real working destinations and gives an exact installation command.

- **−2:** At 390×480 the installation Copy button starts at y=600.64px, below the first viewport. The selected showcase occupies the space before the primary installation action despite the repo's initial-view installation target.

Evidence: `evidence/v08/ordinary-cold-19/HOME-short.png`, `evidence/v08/ordinary-cold-19/browser-metadata.json`.

### Interaction ergonomics: 15/18

Reply/archive/Undo, document format Undo, reading-list recovery, festival overlap resolution, owner assignment and repair staffing all completed.

- **−3:** The standalone Stillwork destination supplied by the homepage uses embed=1. In its operated phone editor, all visible controls are local document controls; Inbox/Analytics/module navigation disappear. Moving between those modes requires returning to the homepage controls or changing the route rather than an in-workspace transition.

Evidence: `evidence/v08/ordinary-cold-19/HOME-stillwork-phone-active-corrected.json`, `evidence/v08/ordinary-cold-19/operations.jsonl`, `evidence/v08/ordinary-cold-19/HOME-festival-myday.png`, `evidence/v08/ordinary-cold-19/HOME-mend-overlap-dialog.png`.

### Responsive and enlarged-text behavior: 11/14

The operated child dialogs keep actions available, and all required workflows completed across the requested sizes. No page-width overflow was observed in the active text2x states.

- **−2:** Stillwork caps the long title in its own scrolling textarea. At 390×480 it has clientHeight 134px versus scrollHeight 176px; the separate body viewport is only 140px. The initial title view cuts text at a line boundary, and text2x makes the clipping more conspicuous. Ctrl+End reveals the complete ending, so this is a reading/editing cost rather than lost text.
- **−1:** At homepage text2x, the huge display heading dominates more than the first viewport and breaks remarkable across lines. The page remains scrollable, but active choices are pushed considerably farther away.

Evidence: `evidence/v08/ordinary-cold-19/HOME-stillwork-phone-text2x-active-corrected.png`, `evidence/v08/ordinary-cold-19/HOME-stillwork-short-active-corrected.png`, `evidence/v08/ordinary-cold-19/HOME-stillwork-short-title-end.png`, `evidence/v08/ordinary-cold-19/HOME-phone-text2x-active-stillwork.png`, `evidence/v08/ordinary-cold-19/browser-metadata.json`.

### Authored content and state continuity: 14/14

Stillwork's bilingual document and corrected prose, Markdown Undo, reply, archive/Undo, Margin list, Festival plan and Release owner changes survived the exercised reload/reopen paths. MEND preserved exact bilingual notes and Undo across reload; its final schedule had 0 unstaffed and 0 overlaps. Real CSV and HTML downloads contained the authored title and complete corrected notes.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/HOME-stillwork-own-desktop.png`, `evidence/v08/ordinary-cold-19/HOME-margin-reading-list.png`, `evidence/v08/ordinary-cold-19/HOME-festival-myday.png`, `evidence/v08/ordinary-cold-19/HOME-release-export.csv`, `evidence/v08/ordinary-cold-19/HOME-mend-schedule.csv`, `evidence/v08/ordinary-cold-19/HOME-mend-schedule.html`, `evidence/v08/ordinary-cold-19/HOME-mend-export-rendered.png`, `evidence/v08/ordinary-cold-19/operations.jsonl`.

### Finished craft: 6/6

The main linked controls and recovery paths operate, clipboard copy contains the exact installation command, and MEND's exported schedule is a usable standalone artifact.

No deduction in the operated scope.

Evidence: `evidence/v08/ordinary-cold-19/HOME-mend-overlap-dialog.png`, `evidence/v08/ordinary-cold-19/HOME-festival-myday.png`, `evidence/v08/ordinary-cold-19/HOME-release-export.csv`, `evidence/v08/ordinary-cold-19/HOME-mend-export-rendered.png`.

## Completed work and retained evidence

A received a long CJK/English bean name, multi-paragraph tasting prose, a custom flavor and a recipe. A keyboard transition, phone save, reload, correction, archive and Undo were completed. The actual JSON export was imported into a new private browser context; corrected prose matched exactly.

P received a long bilingual class title and notes, a one-seat capacity, a named attendee with substantial prose, and a second waiting-list attendee. Cancellation exposed a vacancy; promotion filled it; Undo recovered the respective state. Corrected attendee text survived a real backup export and fresh-context import.

G received a long item name through inline inventory creation, a long borrower name and a multi-paragraph handover note. Correction, return, Undo and fresh-context import all completed with exact corrected-note equality.

Stillwork received a real synthetic reply via Control+Enter, followed by archive/Undo/reload. A new long bilingual document was formatted, the format change undone, saved, reopened, corrected under text2x and reopened again with exact text equality. Margin's empty search, book detail, reading-list save, reload, remove and Undo were operated. Festival's overlapping pair survived reload, was resolved, undone and corrected. Release Queue's owner change was made with keyboard input, archived and undone, persisted as Nora, and exported in a real filtered CSV. MEND received a long bilingual session name and substantial notes, a correction, reload, persisted Undo, and staffing edits that ended with **0 unstaffed · 0 overlaps**. Its real CSV and standalone HTML exports retain the full corrected handover; the HTML was opened and visually inspected.

The raw log is `evidence/v08/ordinary-cold-19/operations.jsonl`. It includes every browser command, result, console/page error, caught first-run failure, corrected probe and download event. The actual fixed-name downloads are:

- `A-notes-export.json`
- `P-course-backup.json`
- `G-loan-backup.json`
- `HOME-release-export.csv`
- `HOME-mend-schedule.csv`
- `HOME-mend-schedule.html`

Timestamped copies from the browser download listener are also retained.

## Responsive and text2x method

The tested viewport sizes were **1440×900, 390×640, 320×568 and 390×480**. Active editors, detail dialogs, changed owner state and saved plans were used; landing screenshots alone did not determine the judgment.

For text2x, the worker first snapshotted every element in the body, including the body itself, before changing any original element. It recorded computed font size and line height. Numeric computed line heights were retained as absolute px values; any computed `normal` line height was resolved using an offscreen same-font normal line box and explicitly marked as measured in the snapshot. Only after that complete baseline existed did it set every original element's font-size and line-height to exactly twice those numeric absolute px values. Layout width, height, padding, margin, transforms and browser zoom were not scaled. Each JSON records the baseline, method and actual post-application samples.

Examples: A body 16/24 → 32/48px; P body 15/23.25 → 30/46.5px; G body 16/24 → 32/48px; Stillwork body 14/21 → 28/42px; HOME body 16/24 → 32/48px. Element counts: A 330, P 217, G 112, corrected active Stillwork 148, Margin 122, Festival 234, Release 117, MEND 337, HOME 199.

Application rerenders can replace styled nodes. The initial all-element snapshots and corresponding screenshots are the text2x evidence; later interaction screenshots are described by their actual rendered state. Every successful completion was judged alongside screenshots and readable controls, not solely a scrollWidth check.

## First-run failures and corrected probes

- **preflight absolute cwd — tool setup:** INVALID_ARGUMENT: absolute cwd rejected by ll1 workspace wrapper; cwd '.' succeeded. Product pages had not been opened.
- **a03 — probe correction:** Search field hidden in phone detail; used visible 筆記 back action in a05, then searched/reopened. No content loss.
- **p04 and p05 — probe correction:** Tried role=button for 編輯報名; rendered control uses role=menuitem. p06-inspect established the role and p07 completed the operation. Menu was present; no disappearing-menu defect.
- **g03 — probe correction:** Exact accessible name differed from visible gear title because the button includes borrower context. g04 inspected the accessible name and opened the observed visible title.
- **h01 — probe correction:** Copy button accessible name is Copy installation command. h02 used the observed button; h07 independently read the exact clipboard command.
- **h05 — state correction:** First phone Stillwork captures showed the document list after reload/responsive transition. Retained those files; h06 explicitly reopened the authored note and captured/tested active editor states at all phone sizes plus exact text2x.
- **r03 — state interpretation correction:** Owner selection autosaved before Export, so Export downloaded immediately rather than opening a pending-change dialog. Filename HOME-release-phone-text2x-dialog.png is retained; its actual content is the scaled active release detail/owner surface. r03's snapshot is the original all-element 2x evidence. rm04 records keyboard owner correction and the subsequent rerendered surface separately.

These records remain in the evidence. The incorrect role/name probes do not count as application failures.

## Freeze and cleanup

The verdict, criterion ledger and provenance were written as a first-verdict set after the final browser inspection and before any product-source reading. All **13 owned private contexts** were closed. Worker **2626a8f5976d42689e55b961a4845525** completed with exit code **0**, output drained through byte **186245**, and `has_more=false`. The shared server at port 5840 was left running. Product files, previous evidence and other agents' work were not modified. No commit or publication was made.

Frozen at: 2026-12-05T09:16:31.013Z
