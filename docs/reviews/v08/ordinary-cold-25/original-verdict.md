# Phase 1 — original product judgment

**Reviewer:** ordinary-cold-25  
**Preregistered:** 2026-12-05 17:48:05 UTC  
**Decision record:** [original-verdict.json](original-verdict.json)  
**Seal and lifecycle:** [phase-1-seal.json](phase-1-seal.json), [cleanup.json](cleanup.json)  
**Complete public inventory:** [public-manifest.md](public-manifest.md)

## Decisions

| Exact candidate | Score / 100 | Adopt for my ordinary work? | World-class finished product? |
|---|---:|---|---|
| A — 回甘, refinement-14 | **100** | **Yes** — personal coffee notes and recipes | **Yes** |
| P — 土間, refinement-9 | **98** | **Conditional** — preserve the original terminal newline first | **No** |
| G — 借光, refinement-9 | **99** | **Yes** — my equipment and lending records | **Yes** |
| H — frozen Home27 and its Stillwork workspace | **98** | **Conditional** — I would use Documents for local writing; Inbox and Analytics remain a local demonstration | **No** as my ordinary combined workspace |

A and G are products I would start using with my own records. Their complete everyday loops held together through revision, recovery, offline reload and native restoration. P's roster workflow is equally convincing, but its first save changes authored text. H is a polished website and local workspace demonstration; its reply confirmation explicitly says “Reply sent in this demo.” and its report labels the observations “Demo data”. I would put personal notes in Documents today. I would choose a working communications and reporting product for my ordinary Inbox and Analytics work.

The numerical score evaluates the UI contract actually exercised. The preregistered adoption and world-class gates also ask whether I would move my ordinary work into the exact candidate and call it excellent finished software. H's combined-product gate remains unmet. I have not subtracted points for an unadvertised mail-delivery or data-ingestion feature. This distinction is part of the original decision, recorded before any source or skill inspection.

The maximum score for A reflects the criteria and tasks below: I found no product failure or recurring cost that justified removing a point. The score was not normalized to the other candidates.

## Exact entries and independence

| Candidate | Frozen entry |
|---|---|
| A | http://127.0.0.1:5840/studies/current-input/new-product/refinement-14/app/ |
| P | http://127.0.0.1:5840/studies/plain-brief-pottery/refinement-9/app/ |
| G | http://127.0.0.1:5840/studies/plain-brief-gear/refinement-9/app/ |
| H website | http://127.0.0.1:5840/ |
| H workspace | http://127.0.0.1:5840/demo/?scene=inbox&mode=after |

I wrote [the rubric and evidence plan](preregistration.json) before opening any candidate. H's rubric and ordinary task plan were registered while its entry was pending; [the frozen-entry receipt](../../../../evidence/v08/ordinary-cold-25/H-frozen-entry.json) precedes H exposure.

I read the WebCodex task-mechanics skill to operate the tools. I did not read product source, Productive UI skill instructions, builder reports, other reviews, comparison products or prior scores. The task setup automatically displayed root AGENTS.md and changed-file names; no review content from that list was opened. The review used one owned task, one private worker and isolated persistent browser profiles. No product source, Git index or shared server was changed.

## Criteria, scores and complete deductions

Adoption required at least 80 points, willingness to move my relevant ordinary records into the product, preservation through portable restoration and no recurring phone blocker. World-class required at least 94 points plus complete core loops, clear discovery, excellent composition, efficient work, reversible consequential actions and complete content usable at all five sizes with genuinely doubled text. A score never overrode the qualitative gate.

| Criterion and preregistered components | Maximum | A | P | G | H |
|---|---:|---:|---:|---:|---:|
| Clarity: purpose/next action 4; priority 4; identity/finish 4 | 12 | 12 | 12 | 12 | 10 |
| Workflows: create/revise 8; find/resume 6; domain sequence 8; efficiency 3 | 25 | 25 | 25 | 25 | 25 |
| Fidelity: entered text/values 8; native portability 8; IDs/relations 4 | 20 | 20 | 18 | 20 | 20 |
| Continuity: draft/reload 5; offline write/reload 5; reversal 5 | 15 | 15 | 15 | 15 | 15 |
| Responsive: five ordinary sizes 6; five doubled sizes 6; keyboard/touch 6 | 18 | 18 | 18 | 17 | 18 |
| Craft: honest feedback 4; legibility/density 3; recovery affordances 3 | 10 | 10 | 10 | 10 | 10 |
| **Total** | **100** | **100** | **98** | **99** | **98** |

Every unlisted component receives its preregistered maximum. There are exactly three numerical deductions:

### P-F1 — two points from entered-text fidelity

I entered a 1,099 UTF-16-unit original course note containing Traditional Chinese, English, Japanese, French punctuation and a final newline. On the first save and reopen, it had 1,098 units. The first difference was position 1,098: the terminal newline had disappeared. This repeated in **all ten** viewport/font cases. The rest of the text matched.

This is a small, deterministic loss of authorship fidelity. It violates my registered exact-text adoption condition even though the visible prose remains readable. The later revision explicitly re-entered the full original and appended a separate revision paragraph. Because the original final newline then sits inside the revised value, every original character survives in those final native exports. That successful later export does not erase the first-save observation.

Evidence: [all ten matrix results](../../../../evidence/v08/ordinary-cold-25/matrix-results.jsonl), [unchanged original inputs](../../../../evidence/v08/ordinary-cold-25/original-input.json), [native restoration](../../../../evidence/v08/ordinary-cold-25/P-native-roundtrip.json). The practical fix is to retain the entered boundary whitespace when saving course notes.

### G-R1 — one point from keyboard/touch reachability

At **320 × 568 with doubled text**, “借用紀錄” extends from x=275.77 to x=379.78 in a 320px viewport. Its incomplete label signals another destination, but reaching the full target requires horizontal movement of the navigation strip. One native horizontal wheel gesture moves it into x=199.77–303.78, after which the history opens normally.

The cost is one additional discovery and navigation gesture, not a blocked history workflow. All ordinary-size and doubled-text record operations completed. A presentation that exposes the full destination at this size would remove that cost without adding a separate secondary row.

Evidence: [measured native navigation](../../../../evidence/v08/ordinary-cold-25/G-navigation-reachability.json), [before](../../../../evidence/v08/ordinary-cold-25/screenshots/G-320x568-2x-history-before-scroll.png), [after horizontal movement](../../../../evidence/v08/ordinary-cold-25/screenshots/G-320x568-2x-history-after-scroll.png), [opened history](../../../../evidence/v08/ordinary-cold-25/screenshots/G-320x568-2x-history-opened.png).

### H-C1 — two points from information priority

The ordinary 390 × 844 first view shows the workspace entry. At **390 × 420 with doubled text**, “Open workspace” initially begins at y=1,564.5. Four native 320px downward wheel movements bring it to y=284.5, where it can be clicked. The frozen workspace then opens correctly.

The enlarged short-screen visitor must travel roughly three viewport heights before reaching the requested task entry. The homepage retains its visual character, but the action becomes substantially less immediate. Giving the existing header a compact workspace destination would reduce this cost.

Evidence: [native discovery record](../../../../evidence/v08/ordinary-cold-25/H-short-home-discovery.json), [initial enlarged view](../../../../evidence/v08/ordinary-cold-25/screenshots/H-390x420-2x-home.png), [entry after scrolling](../../../../evidence/v08/ordinary-cold-25/screenshots/H-390x420-2x-workspace-entry-visible.png).

## First visual judgment, recorded before deep work

The original timestamped statements remain in [first-visual-judgments.jsonl](../../../../evidence/v08/ordinary-cold-25/first-visual-judgments.jsonl).

**A, 17:50:19 UTC.** Warm editorial character, a clear primary action and a useful list/detail split made this feel like a deliberate coffee journal. Recipe values were easy to scan and selection was obvious. The phone showed search, filters, a create action and nearly four full records without an explanatory block. The first phone capture resized the still-unmodified fresh desktop context; later phone matrix cases used their own empty profiles.

**P, 17:55:08 UTC.** The studio identity was calm and coherent. Capacity, waitlist and student actions were located where I expected to use them. A fresh phone context showed the course list with nearly six courses visible and compact calendar/search controls. I retained an earlier resized-desktop phone capture that had kept its selected detail state, then opened the fresh context before deeper work.

**G, 18:00:40 UTC.** The empty state made “record a loan” immediate. Starting with the borrower avoided an inventory setup detour, and the three primary destinations were visible. The green/yellow identity was specific enough to remember without dominating the task. The phone presented the same first task with generous targets.

**H website, 18:08:53 UTC.** Large typography, a restrained palette and a finished-work preview gave the page strong visual appeal. It clearly presented a UI-building skill. “Open workspace” was naturally named and gave a direct route to the app. On the ordinary 390 × 844 phone, the headline, sample, install command and workspace link fit in the first screen.

**H workspace, 18:09:39 UTC.** The inbox was recognizable immediately: conversation list, selected thread, archive and reply occupied useful working positions. Seven complete conversations were visible in the desktop capture. The phone used its space efficiently and kept status filtering and navigation in compact existing bars. I treated homepage marketing numbers as copy; the review's measurements come from my own captures and operations.

## Work completed with original content

The complete authored originals are in [original-input.json](../../../../evidence/v08/ordinary-cold-25/original-input.json). Short content served as titles, a second student's note, a second loan note, an inbox reply and a second document. The substantial texts concerned the actual tasks: coffee tasting and recipe comparison, ceramic class planning, equipment handover and a community reading day.

| Candidate | Substantial text, UTF-16 units | Unicode code points | Exact first reopen, matrix | Revised original retained in native exports |
|---|---:|---:|---:|---:|
| A | 1,105 | 1,105 | 10 / 10 | 10 / 10 |
| P | 1,099 | 1,097 | 0 / 10 — one terminal newline removed | 10 / 10 after explicit original re-entry plus revision |
| G | 1,236 | 1,234 | 10 / 10 | 10 / 10 |
| H | 1,196 | 1,194 | 10 / 10 | 10 / 10 |

The texts include accented names, mixed scripts, punctuation, line breaks and emoji. The two length measures avoid treating a UTF-16 surrogate pair as two user-visible characters. Deliberate revisions are separate strings in the input file. A later readiness measurement appended H's already-authored short note; its exact before/after values are retained in [H-readiness-intentional-edit.json](../../../../evidence/v08/ordinary-cold-25/H-readiness-intentional-edit.json).

### A — coffee journal

I removed the clearly labelled demonstration records through the UI, created “雨後的衣索比亞・桃香”, entered origin/roaster, dose, water, temperature, grind, duration, a recipe, flavours, rating and the full tasting note. I left the draft through the visible keep-draft action, reloaded, continued it and checked the exact text. I saved, revised the title and notes, and found the earlier record through search.

“照這杯再沖” carried useful brew identity and recipe values into another cup while leaving the new tasting/rating to be entered. I renamed the reused cup and saved it while the browser was offline, then actually reloaded offline. I archived the original and used Undo. The native export restored two records into a fresh empty browser context, with every field and ID equal.

This sequence supports the adoption decision: the journal helps me repeat a good brew, correct it and retrieve it later, while retaining a portable copy of my work.

### P — course roster

I created a capacity-two course and three students: 林庭安 / Ting-an, Léa Martin and 美咲 さとう. The third registration became waitlisted. I cancelled a registration and undid it, cancelled again, promoted the waitlisted student, undid that promotion and restored the cancelled registration through the visible cancelled section. Capacity and roster membership followed the operations.

I created a second course, left its unfinished form, reloaded and continued the retained draft. Searching for Léa brought me to the correct course and person. I revised that student's note, revised the main course title/note while offline and reloaded offline. The full backup restored two courses and three student registrations, including IDs, nested relationships, notes and current states.

The workflow is strong enough for a real studio roster. P-F1 is the exact remaining condition for my adoption. The expanded student note reaches its final contact address in every ordinary and doubled viewport; all ten verified tail rectangles are inside the viewport.

### G — equipment lending

I started with the borrower, created a recorder and a tripod inside the loan flow, entered the long handover note and verified that closing/reloading resumed both selected items and the note. The native date picker set a due date. I saved and edited useful loan details, then saved the note revision and reloaded while offline.

I returned only the tripod, checked the remaining recorder, undid the partial return and repeated it. The now-available tripod could be lent to Élodie Chen while the recorder remained on the first loan. I searched the correct borrower, renamed the recorder and added its own original equipment note. Returning the recorder completed the first loan in history while the second remained active.

The native backup restored both equipment items and both loans, retaining their IDs, references, return states and text. This is a complete personal lending loop, with useful reversibility at the point where a mistaken return would otherwise create confusion.

### H — website, inbox, documents and analytics

I began from the frozen homepage in fresh desktop and phone contexts and used its visible “Open workspace” link. I drafted the authored short reply, reloaded and recovered it, sent it through the visible keyboard shortcut, archived the conversation and used Undo. The reply remained searchable and appeared in the native workspace export.

In Documents I created the long community-reading-day note. The UI has an explicit Save action; its unsaved draft also survived a reload. I saved, reopened, revised the title/body and performed an actual offline save/reload. I created a second short document and found the first through search.

In Analytics I changed the period and switched to the table. The seven-day native CSV contains seven observations; November 25 has an incoming value of 67 and empty resolved/first-reply fields. The UI also marks that observation as missing. A thirty-day export contains thirty rows. Missing data remained distinguishable from zero.

A complete workspace export restored 12 conversations and eight notes, plus note drafts, note order and the selected note. Every original workspace field, ID and relationship compared equal. The UI's local-demo boundary is explicit; it drives my conditional adoption and combined-product world-class decision.

## Five sizes, genuine doubled text and native evidence

Each candidate completed long-content creation, saving, reopening and a relevant domain action at:

- 1440 × 900
- 1024 × 768
- 390 × 844
- 320 × 568
- 390 × 420

Each size was run at ordinary text and genuinely doubled text: **40 completed matrix cases**. A revised/exported, P registered/cancelled/undid, G partially returned/undid, and H replied/archived/undid, wrote/reopened a document and used Analytics. These were working sessions with original text, not screenshot-only checks.

The [font method](../../../../evidence/v08/ordinary-cold-25/font-scaling-method.js) restores its own previous overrides, measures every HTMLElement including the html root, then applies exactly twice each computed font size and twice each originally numeric line height. It repeats after new UI elements appear. Originally `normal` line heights stay `normal`; they are never replaced by an invented pixel value. Native appearance is unchanged.

The final [quantitative record](../../../../evidence/v08/ordinary-cold-25/quantitative-final.json) contains:

| Measurement | Observed result |
|---|---:|
| Font measurement records | 279 |
| HTMLElement measurements | 42,129 |
| html-root measurements | 279 |
| Numeric line-height measurements | 33,859 |
| Originally normal line-height measurements | 8,270 |
| Font-size / numeric-line-height mismatches | 0 / 0 |
| Normal line-height changes / native appearance changes | 0 / 0 |
| Geometry records | 120 |
| Document horizontal overflows | 0 |
| Native event records | 8,435 |
| Input events | 2,788 — all trusted |
| Trusted click / keydown events | 1,038 / 578 |
| Actual retained native downloads | 65 |
| Observed console warnings/errors or page errors | 0 |

Nine geometry records include a control outside the document viewport, principally the enlarged navigation strip. Those records are preserved. The zero-overflow statement concerns document width, and G's separately measured navigation cost is deducted above.

Eight [contact sheets](../../../../evidence/v08/ordinary-cold-25/contact-sheets/) collect every form and saved-state viewport for visual inspection. Original full-size screenshots remain alongside them. G's long detail and P's expanded notes were also reached by native scrolling. The verified P tail record excludes an earlier hidden text-node measurement that had a zero-size rectangle.

## Native portability, offline work and readiness

All four deep journeys wrote while the browser network was actually offline and then reloaded the page while still offline. Saved values remained available. The operation records include the offline transitions and the screenshots show the resulting state. These successful reloads used the candidates' cached pages and browser storage.

| Native restore | Restored content | Result |
|---|---|---|
| A | Two coffee records; all entered recipe/tasting fields and IDs | Every field equal |
| P | Two courses, three student registrations and their relationships | Every field equal |
| G | Two equipment items, two loans and item/return relationships | Every field equal |
| H | 12 conversations, eight notes, drafts, order and selected note | Every field equal |

The files were downloaded by the browser and imported through the native file chooser into separate fresh contexts. A and P's default demonstration records were removed through their own UI where needed. H's explicit import confirmation replaced its fresh-context demonstration workspace. The re-exported files were compared field by field, including IDs and relationships; object key order was ignored. The original A whole-object comparison that incorrectly treated key order as a difference remains in evidence beside its corrected field comparison.

A final native-readiness probe used browser `performance.now()` around an action and an explicitly awaited visible state:

| Candidate | Open editor | Native long-text insertion ready | Saved state ready |
|---|---:|---:|---:|
| A | 79.1 ms | 58.6 ms | 41.6 ms |
| P | 69.3 ms | 257.5 ms | 40.4 ms |
| G | 271.0 ms | 102.0 ms | 73.5 ms |
| H | 30.8 ms | 50.4 ms | 32.4 ms |

These single observations include automation actionability/scrolling overhead. They measure driver-action-to-visible-readiness, not human typing speed. Passive browser event times and full host operation start/end durations remain in the raw logs.

## Failed probes, recovery and lifecycle

[operations.jsonl](../../../../evidence/v08/ordinary-cold-25/operations.jsonl) retains each failed browser attempt and its recovery. [tool-failures.json](../../../../evidence/v08/ordinary-cold-25/tool-failures.json) retains the infrastructure/tool rejections. None of the following earned a product deduction:

| Attempt | Observed cause and recovery |
|---|---|
| A restore initially refused connection | Root's shared preview had reached its process time limit. Root restarted the same port; the same private restore context then completed. |
| A initial JSON equality was false | Whole-object serialization compared key order. The preserved fieldwise comparison has zero differences. |
| P demo-removal locator timed out | The visible action was a menu item, not a button. Selecting its observed text worked. |
| P new-course locator timed out after reload | The visible action had correctly changed to “繼續課程”. Continuing it retained the draft. |
| G segmented date entry stayed blank | The native date picker completed the intended date. |
| G return confirmation locator timed out | Its visible name included the selected item count. The observed native control completed the return. |
| H initial save wait timed out | I had assumed autosave. The explicit Save action worked, and the unsaved draft also survived reload. |
| H mobile global-navigation locator was hidden | The document editor has a visible “Back to documents” action. Using it before workspace navigation completed the same profile's case. |
| P first “tail” screenshots were early | Control+End was captured before scroll settled. Native wheel movement plus settling produced the retained verified tail captures. |
| First P tail rectangle was zero-sized | A hidden duplicate text node was selected. The corrected measurement requires a nonzero rendered range; all ten final rectangles are visible. |
| H readiness probe reinserted identical text | The app correctly remained Saved. A separately recorded intentional note addition produced a real Save transition. |
| Wrong own filename / mistyped process ID | Corrected the harness references; product state was unaffected. |
| Absolute working-directory rejection / payload limits | Used the permitted default workspace and own script files. Rejected payloads did not execute. |
| Process-cap rejection | Reused the owned worker's stdin bridge. No other process was stopped. |

One failed browser request is recorded: the shared-preview connection refusal. No Chromium disconnect occurred. The private browser contexts and the owned worker were closed at the end; completed helper processes had already exited. The [cleanup receipt](cleanup.json) records the final owned-worker exit. Private profiles and runtime files remain outside the public manifest so the retained evidence contains no browser profile or credential material.

Phase 2 begins only after [the phase-1 seal](phase-1-seal.json). It will use a separately supplied pinned shipping revision and comparison entries. This original report, its scores and its adoption decisions will remain unchanged.
