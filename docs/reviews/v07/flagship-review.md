# Independent flagship review — v0.7 working tree

The four declared case journeys reach full credit after the observed repairs. The original review found a blocked repeat save, narrow editing defects, obstructive feedback, an evidence-entry mismatch and a weak analytics first frame. Those findings and their original scores remain below, followed by the actual repair retests. The next substantial adoption experiment is a fresh ordinary-language task using the installed v0.7 skill.

## Review record

| Field | Observed scope |
|---|---|
| Reviewer | One independent GPT-6 Astra Pro agent, `/root/review_v07_flagship`; this reviewer did not author product source |
| Working tree | `/home/nvidia/ping/productive-ui`, HEAD `2f5699fe14671a5b13829391dbcfd5e23fed07fc`, with concurrent uncommitted work |
| First observation | 2026-12-04 05:21:41 UTC |
| Initial exploration | 05:21–05:32 UTC; normal entries first, then workflows and implementation evidence |
| Retest cutoff | 2026-12-04 05:53:12 UTC |
| Browser | Playwright 1.65.2; actual review browser Chromium 159.0.8154.6 |
| Main viewports | 1440×900, 390×844 and 320×568 |
| Enlargement layout | Fresh 720×450 CSS-pixel contexts at device scale 2, producing 1440×900 output; equivalent layout space at 200% desktop enlargement |
| Evidence | [final-revision-scope.json](evidence/flagship/final-revision-scope.json) and the evidence directory referenced throughout this report |
| Scoring | The ten criteria in [docs/design-quality-rubric.md](../../../docs/design-quality-rubric.md); sum × 2, with visual criteria accounting for half |

The initial entry inspection preceded reading implementation notes, historical reviews or the rubric. Browser actions used visible controls. Separate fresh contexts prevented earlier work from populating later entry states; dedicated contexts retained data for reload/return checks. Actual screenshots supplied the visual judgments. Existing automated reports were read afterward as engineering evidence.

The 100-point results apply to the explicit small-product briefs, devices and states below. Adoption evidence has its own dated findings in the final section. The six-app and Squoosh v0.7 material was still integrating during this review; the adoption observations refer to README modified at 05:20:27 UTC, adoption.md at 05:19:22, SKILL.md at 04:41:53 and the Squoosh README at 04:07:10.

## Score progression

| Case | Original review | Repair retest | Final retest | Declared journey |
|---|---:|---:|---:|---|
| Homepage | 94/100 | 98/100 | **100/100** | Discover the skill, open a real example, and install it; the first impression should be worth stopping for. |
| Margin | 96/100 | 100/100 | **100/100** | Discover one of six books, save several, compare them and resume a reading list. |
| Release queue | 86/100 | 100/100 | **100/100** | Find a blocked deployment, assign an owner, save, return, and archive/undo. |
| Stillwork (Inbox, Editor, Analytics) | 84/100 | 98/100 | **100/100** | Inbox reply/save/reload; document edit/preview/outline/save/return; analytics range and CSV. |

The middle column preserves the review after the substantive repairs and before the inline usage link and 12px inbox filter. Final changes were observed at 05:53 UTC. Every criterion below includes an artifact or completed action; each original score below five points to a concrete finding and correction.

## Completion gates and actual journeys

| Case | Original result | Final observed result |
|---|---|---|
| Homepage | Public measurement destination did not match its stated workspace condition (F01). | Example open/return and Copy work; actual public workspace reproduces eight complete rows. |
| Margin | Normal journey completed; narrow recovery feedback overlapped Save (F04). | Discover/save three/compare/resume/reload; keyboard close/return focus; failed-write retry and empty recovery pass. |
| Release queue | Failed: repeated owner save at 320px was obstructed after archive/undo (F02). | Blocked owner assignment/return/reload/archive/undo/re-edit/save/reload; keyboard and failed-write retry pass. |
| Stillwork (Inbox, Editor, Analytics) | Normal data journeys completed; narrow outline and feedback controls had access defects (F03/F04). | Reply/draft/reload, edit/preview/outline/save/return, new-note recovery, range/table/CSV, failure retries and responsive chart pass. |

**Margin.** I opened the featured book, saved it, used Next to save two more, returned to the reading list and reloaded. The saved set remained three books. The list provided author and summary beside each cover; Continue review resumed Rooms for Looking at 2 of 3. The settled 320×568 dialog kept navigation and Save visible while its reading area scrolled. Search-empty and zero-book states offered a route back. Keyboard Next/Save/Escape restored the opener. The final focus check also followed the real `#catalogue` link: both Escape and the Close button returned to the original book-title button after the close had settled. See [margin-queue-workflows.json](evidence/flagship/margin-queue-workflows.json), [marginPhone-reading-list.jpg](evidence/flagship/marginPhone-reading-list.jpg), [margin-narrow-review-settled.jpg](evidence/flagship/margin-narrow-review-settled.jpg) and [retest-margin-catalogue-focus.json](evidence/flagship/retest-margin-catalogue-focus.json).

**Queue.** I filtered Blocked, selected Billing worker retry, assigned Mina, saved, returned and reloaded. Archive changed active records from eight to seven and blocked records from three to two; Undo restored both. The original short-phone repeat path then failed because the restore notice intercepted Save. After repair I repeated the entire sequence, assigned Nora, saved and reloaded with Nora retained. Keyboard filter/record/owner/save and Clear search also worked. See [queue-narrow-toast-obstruction.jpg](evidence/flagship/queue-narrow-toast-obstruction.jpg), [retest-queue.json](evidence/flagship/retest-queue.json) and [final-queue-empty-search.jpg](evidence/flagship/final-queue-empty-search.jpg).

**Stillwork Inbox.** A reply draft survived switching to Leo and back, and survived reload. Sending appended the actual reply and retained it after reload. The keyboard route through the composer and Ctrl+Enter worked. A failed storage write kept the draft visible and reported the failure; restoring storage allowed Send to complete. The empty search could be cleared with the visible search field's native clear behavior or Escape. See [stillwork-reply-analytics.json](evidence/flagship/stillwork-reply-analytics.json), [keyboard.json](evidence/flagship/keyboard.json) and [retest-failure-inbox.jpg](evidence/flagship/retest-failure-inbox.jpg).

**Stillwork Editor.** I changed the title to “A considered launch for the whole team,” added a heading, bold text and a three-item list to the document, inspected Markdown preview, used the outline, saved, changed documents, returned and reloaded. The exact title and 177-word body remained. A new empty document accepted and saved a note that returned after reload. The final long-title field wrapped to two lines; the outline target ended at x318 in a 320px viewport. See [editor-landing-workflows.json](evidence/flagship/editor-landing-workflows.json), [retest-editor.json](evidence/flagship/retest-editor.json), [retest-editor-narrow-preview.jpg](evidence/flagship/retest-editor-narrow-preview.jpg) and [final-empty-recovery.json](evidence/flagship/final-empty-recovery.json).

**Stillwork Analytics.** The 7-day range exported seven dated CSV rows; six reported resolved values summed to 576. The missing Nov 25 observation exported blank values, matching the gap and the table's em dash. The first-reply average rounded to 19 minutes. The 30-day view showed 2,667 resolved across 29 reporting days. The revised 320×568 first frame showed the whole trend, its dates and units, and the missing-observation explanation. Resizing to desktop and back retained the layout without page errors or horizontal overflow. See [analytics-7days.csv](evidence/flagship/analytics-7days.csv), [stillwork-reply-analytics.json](evidence/flagship/stillwork-reply-analytics.json) and [retest-analytics-chart-first.json](evidence/flagship/retest-analytics-chart-first.json).

**Homepage.** Copy placed the exact installer command in the clipboard and displayed Copied. The Margin preview opened the working bookshop; Back returned to the site. The repaired Open workspace link was followed into its actual new tab and showed eight complete conversations at 1440×900. The final How to use link appears in the existing compatibility line at 320px and points to the reviewed guide. See [editor-landing-workflows.json](evidence/flagship/editor-landing-workflows.json), [retest-workspace-opened-tab.json](evidence/flagship/retest-workspace-opened-tab.json) and [retest-final-minor-refinements.json](evidence/flagship/retest-final-minor-refinements.json).

## Homepage: criterion scores

**Brief:** Discover the skill, open a real example, and install it; the first impression should be worth stopping for.

**Entry:** `/docs/index.html`

Representative views and action records: [landing-desktop-entry.jpg](evidence/flagship/landing-desktop-entry.jpg), [landing-phone-entry.jpg](evidence/flagship/landing-phone-entry.jpg), [landing-narrow-entry.jpg](evidence/flagship/landing-narrow-entry.jpg), [editor-landing-workflows.json](evidence/flagship/editor-landing-workflows.json), [retest-workspace-opened-tab.jpg](evidence/flagship/retest-workspace-opened-tab.jpg), [retest-workspace-opened-tab.json](evidence/flagship/retest-workspace-opened-tab.json), [retest-home-usage-narrow.jpg](evidence/flagship/retest-home-usage-narrow.jpg), [retest-final-minor-refinements.json](evidence/flagship/retest-final-minor-refinements.json).

| Criterion | Original | Final | Observed reason |
|---|---:|---:|---|
| First impression | 5 | 5 | The first desktop and phone frames pair a large editorial headline with a real Margin cover and a visible installation command. The visitor sees an artifact and an immediate action. |
| Composition | 4 | 5 | Initial: the embedded workspace cropped the evidence advertised as eight complete conversations (F01). Retest: the 900px workspace and actual Open workspace tab expose the intended eight-row working area. |
| Typography | 5 | 5 | The sans headline and italic serif have distinct display roles; the monospace command wraps at 320px while Copy remains usable. Body and navigation stay legible in the inspected frames. |
| Assets and character | 5 | 5 | Margin's illustrated book, Queue's ledger and Atlas's chart provide content-specific proof with a coherent cream/forest palette. The large featured cover remains recognizable on the phone. |
| Finish across states | 5 | 5 | Copy changes to Copied with the exact installation command in the clipboard; the Margin preview opens the working bookshop, and Back returns to the landing page. The live comparison changes scene/mode. |
| Discovery and completion | 4 | 5 | Initial/intermediate F06: the invocation route was far from the prominent installer. Final retest: How to use sits in the existing compatibility line, links directly to docs/guide.md, and remains in the 320x568 first frame at y≈516 without adding a row or overflow. The guide supplies the first ordinary-language request. |
| Continuity and control | 5 | 5 | Opening a real example and returning preserves the expected homepage route; Copy feedback confirms the action. There is no unexplained account or setup step between the preview and the working artifact. |
| Responsive and accessible interaction | 5 | 5 | 1440x900, 390x844 and 320x568 entries retain the main links and Copy control without page overflow. Keyboard navigation reaches the skip link, navigation and Copy; 720x450 layout at 2x output also reflows. |
| Frontend behavior | 4 | 5 | Initial F01: the visible 4→8 claim opened a standalone workspace with six complete rows. Retest: the actual target=_blank destination has embed=1 and eight complete rows, with the measurement condition stated beside the claim. |
| Fit to the brief | 5 | 5 | The visitor can inspect distinct working examples and obtain the installer command. The installation report records a successful isolated installation of the current local skill; the guide supplies agent selection and ordinary-language triggers. |

## Margin: criterion scores

**Brief:** Discover one of six books, save several, compare them and resume a reading list.

**Entry:** `/docs/studies/margin/`

Representative views and action records: [margin-desktop-entry.jpg](evidence/flagship/margin-desktop-entry.jpg), [margin-phone-entry.jpg](evidence/flagship/margin-phone-entry.jpg), [margin-reading-list.jpg](evidence/flagship/margin-reading-list.jpg), [marginPhone-reading-list.jpg](evidence/flagship/marginPhone-reading-list.jpg), [margin-narrow-review-settled.jpg](evidence/flagship/margin-narrow-review-settled.jpg), [margin-queue-workflows.json](evidence/flagship/margin-queue-workflows.json), [retest-failure-recovery.json](evidence/flagship/retest-failure-recovery.json), [retest-margin-close-focus.json](evidence/flagship/retest-margin-close-focus.json), [retest-margin-catalogue-focus.json](evidence/flagship/retest-margin-catalogue-focus.json).

| Criterion | Original | Final | Observed reason |
|---|---:|---:|---|
| First impression | 5 | 5 | The masthead, large illustrated book and short editorial recommendation make the shop and its first action immediately clear. The phone retains the distinctive book-and-note composition. |
| Composition | 5 | 5 | Desktop browsing, the two-column reading list and the phone summary rows each serve a different reading task. The saved list puts author and description beside the cover, making comparison easier than a cover-only grid. |
| Typography | 5 | 5 | Newsreader gives titles and editorial prose a deliberate reading voice; small sans navigation remains separate. Long book titles and descriptions stay readable in the 320px dialog and scrolling detail body. |
| Assets and character | 5 | 5 | All six original covers share a print-like visual language while remaining distinguishable. The featured cup, sun and plant illustration rewards its scale and relates directly to the book's everyday-ritual subject. |
| Finish across states | 4 | 5 | Initial F04: a storage-error notice overlapped the dialog's Save area. Retest: error and success notices sit below Save in the sticky footer; the empty reading list, selected summary rows and detail dialog retain the same visual care. |
| Discovery and completion | 5 | 5 | Open book → Save → Next → Save → Next → Save → Reading list completed through visible controls. Search and category navigation remain available; Browse the shelves recovers the empty list. |
| Continuity and control | 5 | 5 | Three selected books survive reload. Continue review resumes Rooms for Looking at 2 of 3, Next follows the saved subset, and Escape restores focus to the invoking control. |
| Responsive and accessible interaction | 4 | 5 | Initial F04: narrow failure feedback shared the Save hit area. Retest: 390px failure/retry/success controls are separate; the settled 320x568 dialog keeps navigation and Save reachable. Keyboard save, next, close and return focus were exercised, plus enlarged-layout reflow. |
| Frontend behavior | 5 | 5 | Denied storage leaves the list count and saved state unchanged and offers Try again. Restoring storage and retrying produces a saved book that survives reload. Ordinary multi-book saves also persist correctly. |
| Fit to the brief | 5 | 5 | The six-book shop supports discovery, a useful shortlist, side-by-side summary comparison and resumption without requiring a user to configure a visual style or understand implementation. |

## Release queue: criterion scores

**Brief:** Find a blocked deployment, assign an owner, save, return, and archive/undo.

**Entry:** `/docs/arena/candidates/queue-productive-ui-v07-1/`

Representative views and action records: [queue-desktop-entry.jpg](evidence/flagship/queue-desktop-entry.jpg), [queue-phone-entry.jpg](evidence/flagship/queue-phone-entry.jpg), [queue-narrow-entry.jpg](evidence/flagship/queue-narrow-entry.jpg), [queue-narrow-toast-obstruction.jpg](evidence/flagship/queue-narrow-toast-obstruction.jpg), [margin-queue-workflows.json](evidence/flagship/margin-queue-workflows.json), [retest-queue.json](evidence/flagship/retest-queue.json), [retest-queue-narrow-draft.jpg](evidence/flagship/retest-queue-narrow-draft.jpg), [final-queue-empty-search.jpg](evidence/flagship/final-queue-empty-search.jpg).

| Criterion | Original | Final | Observed reason |
|---|---:|---:|---|
| First impression | 5 | 5 | The eight-release ledger, amber Blocked filter and dark review pane reveal the product's object and next action immediately. A compact service glyph system adds identity without distracting from release names. |
| Composition | 5 | 5 | List, owner and status columns align; the selected row connects to the dark detail pane. On phones the interface becomes a clear list/detail route instead of squeezing both panes together. |
| Typography | 5 | 5 | Release names dominate, IDs and service names form secondary metadata, and blocked deployment notes remain readable. The inspected long release names fit both ledger and phone detail layouts. |
| Assets and character | 5 | 5 | The dark ink review surface, pale selected row, amber blocked state and service-specific line icons form a coherent operational identity. Status also has text and symbols. |
| Finish across states | 3 | 5 | Initial F02: the restored notification remained over Save at 320x568 and exposed a stale Undo control. Retest: completed Undo feedback has no Undo button; opening/editing clears old feedback. Empty search offers a clear recovery action. |
| Discovery and completion | 5 | 5 | Blocked → Billing worker retry → Owner → Save → Queue → reopen → Archive → Undo completed using visible controls. Search has a working Clear search route. |
| Continuity and control | 3 | 5 | Initial F02: archive/undo left feedback that obstructed the next owner save. Retest: the exact repeat path saves Nora, returns to the queue and reloads with Nora retained; record counts return from 7 to 8 after Undo. |
| Responsive and accessible interaction | 3 | 5 | Initial F02: the 320px Save center was intercepted by notice text. Retest: Save's center hits the button itself, all phone controls fit, keyboard selection/change/save works, and the 720x450 enlarged layout remains scrollable. |
| Frontend behavior | 4 | 5 | Initial F02: a completed restoration still showed Undo, making the feedback state inaccurate. Retest removes that stale action. Storage rejection keeps the owner draft unsaved; Retry save succeeds and persists after storage recovers. |
| Fit to the brief | 5 | 5 | The blocked-deployment task is complete and repeatable, with readable release context, durable owner assignment and reversible archive. The compact existing-data workflow is preserved. |

## Stillwork (Inbox, Editor, Analytics): criterion scores

**Brief:** Inbox reply/save/reload; document edit/preview/outline/save/return; analytics range and CSV.

**Entry:** `/docs/demo/?scene=inbox|editor|analytics&mode=after`

Representative views and action records: [inbox-desktop-entry.jpg](evidence/flagship/inbox-desktop-entry.jpg), [editor-phone-entry.jpg](evidence/flagship/editor-phone-entry.jpg), [analytics-narrow-entry.jpg](evidence/flagship/analytics-narrow-entry.jpg), [editor-narrow-edited.jpg](evidence/flagship/editor-narrow-edited.jpg), [stillwork-reply-analytics.json](evidence/flagship/stillwork-reply-analytics.json), [editor-landing-workflows.json](evidence/flagship/editor-landing-workflows.json), [retest-editor.json](evidence/flagship/retest-editor.json), [retest-failure-recovery.json](evidence/flagship/retest-failure-recovery.json), [retest-analytics-chart-first.json](evidence/flagship/retest-analytics-chart-first.json), [final-inbox-control-typography.json](evidence/flagship/final-inbox-control-typography.json), [retest-inbox-filter-type.jpg](evidence/flagship/retest-inbox-filter-type.jpg), [retest-final-minor-refinements.json](evidence/flagship/retest-final-minor-refinements.json).

| Criterion | Original | Final | Observed reason |
|---|---:|---:|---|
| First impression | 4 | 5 | Initial F05: Analytics at 320x568 showed its controls and summaries but no plotted trend in the first frame. Retest puts the complete trend, dates, unit and missing-data explanation in view. Inbox and Documents reveal their working objects directly. |
| Composition | 4 | 5 | Initial F01/F05: standalone framing reduced usable rows, and analytics summaries displaced the chart. Retest public workspace exposes eight complete conversations; phone analytics leads with the plot and keeps summaries/table below it. |
| Typography | 3 | 5 | Initial F03: the edited long title clipped mid-word. Retest wraps it in a growing textarea. Intermediate F07: the desktop All active control used 11px type. Final retest raises it to 12px while keeping its 94x36 area, matching the nearby working controls more clearly. |
| Assets and character | 5 | 5 | The forest navigation, lime selection, restrained line icons, reading serif in documents and calm analytical plot form a consistent workspace. Imagery is appropriately absent from data and writing surfaces. |
| Finish across states | 3 | 5 | Initial F04: floating failure/success notices covered parts of Preview or Send. Retest places feedback in normal flow below the heading. New-document, search-empty, selected, preview, save and retry states are visually coherent. |
| Discovery and completion | 5 | 5 | Inbox reply, document title/body edit, Markdown preview, outline jump, save/back/reopen, date-range change, table view and CSV download all completed through the exposed controls. |
| Continuity and control | 5 | 5 | Inbox drafts survive switching conversations and reload; sent replies remain after reload. Edited document title and 177-word body survive switching documents, returning and reloading. A new note saved from the empty editor also returns correctly. |
| Responsive and accessible interaction | 3 | 5 | Initial F03/F04: the 320px outline control clipped and notices obstructed lower actions. Retest fits seven 44px toolbar targets, wraps the title and separates notices. Keyboard reply/outline routes and enlarged-layout reflow work; 1440→320 analytics resize produces no overflow or page error. |
| Frontend behavior | 5 | 5 | The 7-day CSV has seven dated rows, six reported resolved values summing to 576, and blank missing observations. Average first reply rounds to 19 minutes. The 30-day view has 2,667 resolved across 29 reporting days. Storage failures retain drafts and report unsaved state; retry then persists. |
| Fit to the brief | 5 | 5 | All three requested tasks complete with actual editable content, faithful chart/table/export data and durable browser-local results. The product's quiet workspace identity is retained while the task area and phone routes improve. |

## Preserved findings and repair retests

### F01 — material evidence/layout issue

**State:** Homepage claim and its actual desktop workspace destination at 1440x900. **Initial observation:** The 4→8 complete-conversations claim was measured in an embedded 1440x900 workspace, while the normal external link opened standalone framing with six fully visible rows. The homepage iframe also showed less vertical working area than the stated measurement.

**Consequence and correction:** A visitor following the public demonstration could not reproduce the number shown beside it, and the strongest working-space comparison was visually cropped. Align the public destination and iframe with the measured workspace, state the condition beside the result, and exercise the actual published link in the regression.

**Retest — repaired:** The actual new tab now opens ?scene=inbox&mode=after&embed=1. Eight complete rows run from Maya at y109–205.5 to Oliver at y784.5–881. The homepage iframe is 900px high and the label names the 1440x900 workspace.

Evidence: [inbox-desktop-measured.jpg](evidence/flagship/inbox-desktop-measured.jpg), [narrow-and-geometry.json](evidence/flagship/narrow-and-geometry.json), [retest-workspace-opened-tab.jpg](evidence/flagship/retest-workspace-opened-tab.jpg), [retest-workspace-opened-tab.json](evidence/flagship/retest-workspace-opened-tab.json).

### F02 — blocked repeat action

**State:** Queue at 320x568: archive Billing, Undo, open the restored record, change owner, then Save. **Initial observation:** A narrow multi-line REL-107 restored to Blocked notice remained across the Save button. Its text intercepted Save's center; it also kept an Undo action after Undo had completed.

**Consequence and correction:** A successful reversible action prevented the next owner assignment from being saved through the normal primary control. Clear obsolete feedback when a record is opened or edited, remove completed Undo actions, and place phone feedback across the available width without covering the primary control.

**Retest — repaired:** The exact repeat path saves Nora, returns and reloads with Nora retained. The Save center hits BUTTON, and the completed restore notice contains no Undo control.

Evidence: [queue-narrow-draft.jpg](evidence/flagship/queue-narrow-draft.jpg), [queue-narrow-toast-obstruction.jpg](evidence/flagship/queue-narrow-toast-obstruction.jpg), [retest-queue-narrow-undo.jpg](evidence/flagship/retest-queue-narrow-undo.jpg), [retest-queue-narrow-draft.jpg](evidence/flagship/retest-queue-narrow-draft.jpg), [retest-queue.json](evidence/flagship/retest-queue.json).

### F03 — narrow editing defect

**State:** Stillwork Editor with the title A considered launch for the whole team at 320px. **Initial observation:** The title's single-line input clipped real content mid-word. The outline control partly extended beyond the narrow workspace.

**Consequence and correction:** The user could not inspect the full document identity or comfortably use the outline at the required width. Use a growing multiline title field and fit the seven formatting/navigation targets into the available width.

**Retest — repaired:** The title wraps into a 282x68 textarea with scrollHeight equal to clientHeight. The outline target ends at x318 within the 320px viewport; all seven targets have 44px hit areas. Save/reload retains the exact title.

Evidence: [editor-narrow-edited.jpg](evidence/flagship/editor-narrow-edited.jpg), [editorPhone-preview-outline.jpg](evidence/flagship/editorPhone-preview-outline.jpg), [retest-editor-narrow-preview.jpg](evidence/flagship/retest-editor-narrow-preview.jpg), [retest-editor.json](evidence/flagship/retest-editor.json).

### F04 — recovery-state obstruction

**State:** 390px storage rejection in Margin, Editor and Inbox, plus success feedback. **Initial observation:** Margin's error toast shared the dialog footer's Save area. Stillwork's floating feedback covered parts of Preview or Send.

**Consequence and correction:** The interface preserved data correctly but made the recovery control or next task action harder to reach at the moment feedback was needed. Place Margin feedback in the sticky footer's normal flow below Save; place Stillwork feedback in normal flow below the workspace heading, preserving retry/undo actions.

**Retest — repaired:** Fresh denied-storage contexts show separate controls. Margin Try again, Queue Retry save, Editor Save and Inbox Send all succeed after storage is restored; saved results survive reload.

Evidence: [failureMargin.jpg](evidence/flagship/failureMargin.jpg), [failureEditor.jpg](evidence/flagship/failureEditor.jpg), [failureInbox.jpg](evidence/flagship/failureInbox.jpg), [retest-failure-margin.jpg](evidence/flagship/retest-failure-margin.jpg), [retest-success-margin.jpg](evidence/flagship/retest-success-margin.jpg), [retest-failure-editor.jpg](evidence/flagship/retest-failure-editor.jpg), [retest-failure-inbox.jpg](evidence/flagship/retest-failure-inbox.jpg), [retest-failure-recovery.json](evidence/flagship/retest-failure-recovery.json).

### F05 — first-frame composition issue

**State:** Standalone Analytics at 320x568. **Initial observation:** The navigation, controls and summary block occupied the first frame; the trend plot began below the useful first view.

**Consequence and correction:** The analytics entry hid the visual pattern a visitor came to inspect. Lead the phone overview with the chart and put the summary and table beneath it, retaining font sizes and data.

**Retest — repaired:** The chart card occupies approximately y216–516; the plot occupies y286–481. Dates, units and the missing-observation explanation are visible. Resize from 320 to 1440 and back produces no page error or horizontal overflow.

Evidence: [analytics-narrow-entry.jpg](evidence/flagship/analytics-narrow-entry.jpg), [retest-analytics-narrow-entry.jpg](evidence/flagship/retest-analytics-narrow-entry.jpg), [retest-analytics-chart-first-narrow.jpg](evidence/flagship/retest-analytics-chart-first-narrow.jpg), [retest-analytics-chart-first-desktop-resize.jpg](evidence/flagship/retest-analytics-chart-first-desktop-resize.jpg), [retest-analytics-chart-first-narrow-resize.jpg](evidence/flagship/retest-analytics-chart-first-narrow-resize.jpg), [retest-analytics-chart-first.json](evidence/flagship/retest-analytics-chart-first.json).

### F06 — novice activation

**State:** Homepage installation area on the first desktop and phone frames. **Initial observation:** The command and compatible agents are prominent, but the copyable invocation prompt appears at the end of the long page. How to use is available farther down the page.

**Consequence and correction:** A novice who installs from the first frame has to search the page for the next useful action. Add an inline How to use link to the existing compatibility line, targeting the guide or the first-request prompt; keep the current vertical footprint.

**Retest — repaired:** How to use now occupies the existing compatibility line and points to https://github.com/susuky/productive-ui/blob/main/docs/guide.md. At 320x568 its bounds are x237,y515.84,w69,h28, with no horizontal overflow.

Evidence: [landing-desktop-entry.jpg](evidence/flagship/landing-desktop-entry.jpg), [landing-phone-entry.jpg](evidence/flagship/landing-phone-entry.jpg), [landing-narrow-entry.jpg](evidence/flagship/landing-narrow-entry.jpg), [editor-landing-workflows.json](evidence/flagship/editor-landing-workflows.json), [retest-home-usage-narrow.jpg](evidence/flagship/retest-home-usage-narrow.jpg), [retest-final-minor-refinements.json](evidence/flagship/retest-final-minor-refinements.json).

### F07 — task-control readability

**State:** Stillwork Inbox desktop status filter in the public full workspace. **Initial observation:** The All active control renders at 11px in a 94x36 area. It is visually smaller than the nearby working controls despite changing the set of conversations.

**Consequence and correction:** The task-bearing filter requires unnecessarily fine reading at normal desktop size. Raise the control text to 12–13px within its existing toolbar and 36px height.

**Retest — repaired:** The filter is now 12px. Its 94x36 control area is unchanged, and the eight complete conversation rows remain visible.

Evidence: [retest-workspace-opened-tab.jpg](evidence/flagship/retest-workspace-opened-tab.jpg), [final-inbox-control-typography.json](evidence/flagship/final-inbox-control-typography.json), [retest-inbox-filter-type.jpg](evidence/flagship/retest-inbox-filter-type.jpg), [retest-final-minor-refinements.json](evidence/flagship/retest-final-minor-refinements.json).

## Baseline and reference comparison

The baseline/reference comparison followed the independent exploration. Margin's earlier saved-book view used a cover grid; the reviewed summary rows make title, author and description available together for a shortlist decision. Its earlier home composition used two book stages; the current featured original cover and recommendation note have a clearer focal point. The Apartamento reference supports treating a book cover as the visual subject; Margin's six cover illustrations remain its own content. See [docs/studies/margin/v07/before-phone-list.jpg](../../../docs/studies/margin/v07/before-phone-list.jpg), [docs/studies/margin/v07/before-desktop-home.jpg](../../../docs/studies/margin/v07/before-desktop-home.jpg) and [docs/studies/margin/v07/reference-apartamento-books.jpg](../../../docs/studies/margin/v07/reference-apartamento-books.jpg).

Queue's earlier white-and-blue panel treatment gave selection less emphasis. The current dark review pane, pale selected ledger row and amber blocked state create a clearer progression from scanning to acting. The inspected Linear reference supplied precision and selected-context cues; the service glyphs and deployment-note treatment are specific to this release task. See [docs/arena/images/queue-v07-baseline-desktop.png](../../../docs/arena/images/queue-v07-baseline-desktop.png) and [docs/arena/images/queue-v07-reference-linear.png](../../../docs/arena/images/queue-v07-reference-linear.png).

Stillwork retains the same working content across before/after views. The strongest gains are concrete: a larger useful workspace, a readable long document title, reachable phone controls, truthful recoverable save feedback and a chart-first short-phone overview. The eight-row measurement is now tied to the public embedded-workspace destination, while standalone demos retain their comparison navigation.

## Skill and repository adoption review

### A01 — Ordinary-language novice outcome

The current SKILL asks the agent to infer the task, choose a visual thesis, inspect references, build the full journey and review actual desktop/phone behavior. The running Margin and Queue cases demonstrate complete, distinctive artifacts. The historical fresh-agent Margin build used v0.5; the polished v0.7 work is explicitly documented as later refinement.

**Next concrete action:** Run a new, contrasting plain-language brief using an installed v0.7 skill. Publish the exact initial prompt, actual tool/model context, interventions, elapsed time, output and completed-task evidence.

Sources inspected: [skills/productive-ui/SKILL.md](../../../skills/productive-ui/SKILL.md), [docs/studies/margin/README.md](../../../docs/studies/margin/README.md), [docs/studies/margin/v07/notes.md](../../../docs/studies/margin/v07/notes.md), [docs/adoption.md](../../../docs/adoption.md).

### A02 — Transfer to existing and mature products

The quality-frontier and refinement references require preserving established strengths and choosing a measurable next gain. The Squoosh study records a concrete Fit change, preserved codec output, zoom/divider behavior and the route used for the action-count comparison. The repository also documents six existing-product structures.

**Next concrete action:** Complete the in-flight v0.7 six-app/Squoosh publication with the actual source revision, changed behavior and returned-to task for each case. Keep direct implementation, fresh-agent use and historical studies explicitly dated.

Sources inspected: [skills/productive-ui/references/quality-frontier.md](../../../skills/productive-ui/references/quality-frontier.md), [skills/productive-ui/references/refinement.md](../../../skills/productive-ui/references/refinement.md), [docs/studies/squoosh/README.md](../../../docs/studies/squoosh/README.md), [README.md](../../../README.md), [docs/adoption.md](../../../docs/adoption.md).

### A03 — Installation and triggering

README and guide provide npx installation, agent selection, manual paths and ordinary-language triggers. The local working-tree installation report records exit 0 and a copied Codex skill. The homepage now places both the installer and a direct How to use route in the first 320px frame.

**Next concrete action:** At publication, record the public repository install at the shipped revision using the existing installation check process.

Sources inspected: [README.md](../../../README.md), [docs/guide.md](../../../docs/guide.md), [docs/installation-check.json](../../../docs/installation-check.json), [docs/index.html](../../../docs/index.html).

### A04 — Source and evidence honesty

The documentation identifies original assets, references, synthetic demo data, historical failures, direct-applied studies and matched comparison pilots. The nine-project table is presented as positioning. The observed F01 entry/measurement mismatch shows why link-level scope matters even when the measured number itself was reproducible.

**Next concrete action:** Make the public link followed by a visitor part of the existing measurement regression. Update README/results links with the same explicit workspace condition, and keep the original failed review beside each repair. A matched competitor experiment should retain every attempt and its actual conditions.

Sources inspected: [docs/sources.md](../../../docs/sources.md), [docs/design-quality-rubric.md](../../../docs/design-quality-rubric.md), [docs/adoption.md](../../../docs/adoption.md), [README.md](../../../README.md), [docs/results.md](../../../docs/results.md), [skills/productive-ui/references/evaluation.md](../../../skills/productive-ui/references/evaluation.md).

### A05 — Maintainability

The skill is a focused core with references and two dependency-free browser helpers; the showcases are static browser applications. The actual regressions clustered around shared status-message placement, narrow editing geometry and differences between embedded and standalone presentation.

**Next concrete action:** Add the reproduced paths to the existing focused regressions: Queue archive/undo/edit/save at 320px, long editor title plus outline, failed-write/retry controls, and public-link measurement. Keep base/after/embed ownership explicit when modifying the presentation CSS.

Sources inspected: [package.json](../../../package.json), [skills/productive-ui/SKILL.md](../../../skills/productive-ui/SKILL.md), [skills/productive-ui/references/frontend-engineering.md](../../../skills/productive-ui/references/frontend-engineering.md), [docs/demo/finish.css](../../../docs/demo/finish.css), [docs/demo/demo.js](../../../docs/demo/demo.js), [docs/home.css](../../../docs/home.css).

The current core's strongest transferable decision is to treat visual direction, working behavior and preserved product strengths as one delivery task. The references distinguish a new product from a focused refinement and an established mature interface. The frontend guidance ties ownership, durable values, focus, drafts and storage failures to actual return paths. The independent review reproduced failures in exactly those return and recovery states, then verified small repairs. That is useful evidence for maintaining the method.

For adoption, the most informative next result is a contrasting fresh v0.7 run from one ordinary-language brief. Its artifact should show whether the installed instructions produce the same level of decision-making without the refinement history of these flagship cases. Preserve the full prompt/intervention record and judge the resulting UI with the same first-entry and complete-task procedure. The existing nine-project positioning and historical pilots remain useful source material for designing that experiment.

## Engineering support and evidence handling

`python3 scripts/check.py` exited 0: “Skill structure and local links passed.” The later [docs/quality-checks.json](../../../docs/quality-checks.json) record was generated at 05:43:13 UTC using Chrome 152.0.7977.82. This independent browser session used Chromium 159.0.8154.6. Visual judgments above come from the reviewed screenshots and actions, with that report supporting engineering checks after exploration.

The storage-failure checks denied `Storage.setItem` in fresh browser contexts, performed actual UI saves, restored writes, and retried through the exposed controls. They verified draft retention, unsaved feedback, successful recovery and reload persistence. The data remained in the isolated browser contexts.

Primary machine-readable records: [entry-observations.json](evidence/flagship/entry-observations.json), [selected-observations.json](evidence/flagship/selected-observations.json), [margin-queue-workflows.json](evidence/flagship/margin-queue-workflows.json), [stillwork-reply-analytics.json](evidence/flagship/stillwork-reply-analytics.json), [editor-landing-workflows.json](evidence/flagship/editor-landing-workflows.json), [narrow-and-geometry.json](evidence/flagship/narrow-and-geometry.json), [failure-recovery.json](evidence/flagship/failure-recovery.json), [keyboard.json](evidence/flagship/keyboard.json), [analytics-7days.csv](evidence/flagship/analytics-7days.csv), [analyticsPhone-7days.csv](evidence/flagship/analyticsPhone-7days.csv), [retest-queue.json](evidence/flagship/retest-queue.json), [retest-editor.json](evidence/flagship/retest-editor.json), [retest-workspace-opened-tab.json](evidence/flagship/retest-workspace-opened-tab.json), [retest-failure-recovery.json](evidence/flagship/retest-failure-recovery.json), [retest-analytics-chart-first.json](evidence/flagship/retest-analytics-chart-first.json), [final-empty-states.json](evidence/flagship/final-empty-states.json), [final-empty-recovery.json](evidence/flagship/final-empty-recovery.json), [final-enlargement-layout.json](evidence/flagship/final-enlargement-layout.json), [retest-margin-close-focus.json](evidence/flagship/retest-margin-close-focus.json), [final-revision-scope.json](evidence/flagship/final-revision-scope.json), [retest-margin-catalogue-focus.json](evidence/flagship/retest-margin-catalogue-focus.json), [retest-final-minor-refinements.json](evidence/flagship/retest-final-minor-refinements.json). The companion [flagship-review.json](flagship-review.json) contains the per-criterion scores, all findings and the adoption actions.

Three captures are excluded from judgments: `margin-narrow-review.jpg` caught the opening animation, so the settled capture is used; `retest-workspace-public-entry.jpg` shows the unchanged parent page of a new-tab link, so the actual opened-tab capture is used; the first metrics-override reflow attempt still reported 1440×900, so enlargement observations use the later fresh 720×450 contexts. Locator timeouts caused by an incorrect test name were corrected before judging the product.

## Published evidence

[Independent captures and observations](evidence/flagship/README.md) are copied unchanged from the reviewer’s local evidence directory.
