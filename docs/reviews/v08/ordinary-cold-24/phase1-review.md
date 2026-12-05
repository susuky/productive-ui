# Ordinary cold review 24 — Phase 1

**A is ready for daily personal use and reaches this review’s world-class threshold. P is conditional because its tablet roster becomes difficult to scan with long notes. G7 is unsuitable as the main daily lending ledger because a routine historical correction is blocked after relending. H is a capable local workspace and a strong showcase, with its best visual identity on the entry page.**

| Product | Frozen candidate | Weighted score | Daily adoption | World-class judgment |
|---|---|---:|---|---|
| A · 回甘 Coffee Notes | refinement-13 | **94/100** | Yes: personal coffee notebook | **Yes, within the tested personal-notebook scope** |
| P · 土間 Pottery classes | refinement-8 | **79/100** | Conditional: short roster notes; long notes are costly at tablet width | No |
| G · 借光 Equipment lending | refinement-7 | **74/100** | No as the main daily ledger until historical note correction works after relending | No |
| H · entry + Stillwork workspace | H25, frozen 2026-12-05 16:13:25 UTC | **85/100** | Yes for local Documents and an owned demonstration workspace | No |

These are independent judgments under the [preregistered rubric](preregistration.json). A supplied target score was not used. The complete [criterion ledger](criterion-ledger.json), [frozen verdict](phase1-verdict.json), [failed probes and corrections](failed-probes.json), and [publication manifest](publication-manifest.json) accompany this report.

## What the scores mean

The six criteria were registered before opening any product. Ratings use the original 0–5 anchors: absent or harmful; major blocks; repeated workarounds; solid ordinary; excellent with minor roughness; exceptional. The weighted score is the sum of each rating divided by five and multiplied by its weight.

| Criterion | Weight | A | P | G | H |
|---|---:|---:|---:|---:|---:|
| First-look visual craft | 15 | 5 | 4 | 3 | 4 |
| Novice comprehension and navigation | 15 | 4 | 4 | 4 | 4 |
| Core task fitness | 20 | 5 | 4 | 2 | 4 |
| Ownership and continuity | 25 | 5 | 5 | 5 | 5 |
| Responsive and enlarged-text operation | 15 | 4 | 2 | 4 | 4 |
| Recovery and adjacent work | 10 | 5 | 4 | 4 | 4 |

Daily recommendation requires at least 80 and no authored-data loss or broken principal journey. Scores from 65 through 79 indicate conditional use with bounded, recoverable problems. A score below 65 or silent loss of user values or relationships means rejection. World-class requires at least 92, every criterion at least four, completed original-data and recovery journeys, native ownership, and enough distinctive domain usefulness to prefer the product over competent generic forms.

G is in the conditional numerical band, but its blocked historical correction makes my actual daily-ledger decision negative. H’s adoption statement applies to the visible local document and demonstration workflows: Inbox works with demo conversations and Analytics names its source as a demo dataset.

## Method and independence

I wrote my own full-length multilingual scenarios before opening the UIs. They cover a shared reading group’s coffee tasting, a pottery studio’s breakfast-bowl project, a community oral-history camera loan, and a trilingual exhibition’s editing and handover work. Traditional Chinese, English, Japanese, accented names and multiple paragraphs were entered through the actual controls. The [original inputs](raw/inputs.json) are retained.

P turned out to be a class roster. Before opening its form, I recorded a mapping of my original pottery-making scenario: the project title became a course title, its making instructions became course and student notes, and the named recipient became a student. The original data file stayed unchanged. This adaptation is documented in the [first reaction](P-first-reaction.md).

First desktop and phone reactions were recorded before deep tasks. I used isolated Playwright browser contexts, actual native controls, actual downloads and native import previews. No app state was injected. DOM and form values were read for observation; passive events recorded the actions. The only visual mutation was the documented per-element enlarged-text test. Product source stayed untouched.

The primary ownership tests and five-viewport journeys were complete when root sent a status message summarizing a separate G8 repair. I did not open G8, its implementation or its evidence. This message is disclosed because it arrived before the formal phase 1 seal. G7’s observations and the already selected criterion ratings remained unchanged. A final H document-draft roundtrip added coverage without changing the ratings. No product source, product skill source, prior review, score report or builder evidence was opened.

## A · Coffee Notes: the strongest complete product

The first view feels like a personal notebook. Paper color, the deep-green selection, a restrained red action, serif Chinese type and a small pour-over illustration support the same identity. The left list and right detail area are immediately understandable. The primary action is easy to locate. The first concern I wrote down was whether the generous, quotation-like tasting treatment could handle a real long entry. The subsequent original-data journey answered that concern positively. See the [original first view](A-main-first-look.png) and [saved long entry](A-saved-desktop.png).

The authored record includes a long bean name, origin, roaster, numeric recipe, grind details, a custom multilingual flavor, a rating, a favorite and the full tasting note. The next-use action, “brew this again,” makes an especially good domain choice: it keeps the recipe while clearing the previous tasting result and rating. That distinguishes a useful tasting notebook from a form that simply duplicates every field.

Archive followed by actual Undo restores the note. Search finds the authored entries and has a usable empty state. Keyboard opening and Escape return focus to the record action. After entering a complete new draft, closing and reloading, “continue recording” restores the full original bean name and note. These are practical protections for someone writing between pours. See [draft results](A-draft-keyboard.json) and [recovered draft](A-draft-restored.png).

Eight records passed native export, import into a fresh context whose sample records were removed through the UI, and re-export with no user-field or ID differences. Offline editing and reload retained the additional note. All five required sizes allowed a complete enlarged-text edit and save. [Roundtrip](A-roundtrip.json), [offline revisit](A-offline-reloaded.png), and [viewport operations](A-viewports.json) document the results.

I would adopt A for personal daily brewing. Its world-class judgment rests on the combination of a distinctive visual identity, a recipe-aware next action, full writing preservation and reliable local ownership. The score applies to this concrete personal-notebook scope.

## P · Pottery classes: capable workflow, expensive long-note scanning

The course date rail, seat counts, waiting status and terracotta palette communicate a small studio’s workflow quickly. A filled enrollment button takes clear priority over the outlined new-course action. The desktop table is more conventional than A’s notebook. The [original first view](P-main-first-look.png) and [phone view](P-first-phone.png) preserve the initial state.

I created a course with the original long title and making instructions, enrolled Lucía / 林予安, and waitlisted 佐藤美咲. Cancelling the enrolled student exposes an explicit promotion action; it does not silently promote the candidate. I undid the cancellation, increased capacity, explicitly promoted the waiting student, and undid that promotion. Both recovery paths worked. [Waitlist](P-with-waitlist.png), [explicit promotion](P-promoted-explicitly.png), and [Undo](P-undo-promotion.png) show the actual sequence.

The native backup and replacement import preserve seven courses and 24 nested registrations. Every compared user field, identifier and course relationship is equal. An export timestamp changes, as expected for a new export operation. The class roster CSV is an actual download. Offline note editing survives reload. [Roundtrip](P-roundtrip.json), [CSV](P-class-roster-original.csv), and [offline revisit](P-offline-reloaded.png) are included.

The serious weakness appears with ordinary full-length text at 1024px. The roster gives the 419-character note a column only **135.39px** wide. One student row reaches **1210.25px** high. The phone number gets **196.47px**, leaving a large empty region while the note wraps into a narrow ribbon. This harms the main purpose of a roster: seeing who is enrolled and what needs attention together. The [unmodified screenshot](P-1024-long-roster-wheel-top.png) and [read-only geometry](P-long-note-geometry.json) are direct evidence.

All enlarged forms still accept and save the complete note at the five sizes. That operational success earns credit, while the tablet roster’s poor use of space drives the responsive score to two. I would conditionally use P with short notes. A studio keeping longer access requirements, student requests or project instructions would feel this layout cost repeatedly.

## G · Equipment lending: one ordinary relationship change breaks editing

G’s first empty state is unusually direct: name the borrower, then choose equipment. Current loans, inventory and history remain visible on the phone. The green/yellow identity fits the purpose but is visually plainer than A and P. See the [first desktop](G-main-first-look.png) and [phone](G-first-phone.png).

The original loan contains a camera and recorder, full handover instructions, dates, serial information and a named borrower. Partial return works, and actual Undo restores both outstanding items. Offline editing works. After returning only the camera, inventory correctly makes it available while the recorder remains with the original borrower. I then use the native inventory action to lend that returned camera to Lucía.

The failure occurs when I go back to the original loan and change **only its note**. Save is rejected with:

> 其中一件器材目前借給 Lucía Martínez / 河岸展覽攝影組，請先記錄歸還。

Both original equipment checkboxes are checked and disabled. The returned camera’s current borrower is being used to block an unrelated historical note correction. The rejection happens at original 1x desktop scale and at every required viewport with doubled text. It is a semantic user-flow failure, not an enlarged-text or selector problem. [Original-scale failure](G-native-1x-historical-edit-blocked.png), [short enlarged view](G-after-edit-save-attempt.png), and [reproduction ledger](G-historical-edit-failure.json) capture it.

The saved database remains unchanged after the rejected edits. The attempted note survives in a recoverable draft after reload. The native backup, fresh import and re-export preserve two equipment objects and two loans, including IDs, item references and return timestamps. [Roundtrip](G-roundtrip.json) and [restored blocked draft](G-blocked-draft-restored.png) separate good ownership/recovery behavior from the actual editing block.

I would not adopt G7 as the main daily lending ledger. Returning one item and lending it again is ordinary use; writing a historical clarification afterward should not require disturbing the next borrower’s record. This finding remains attached to G7.

## H · Strong entry, coherent local workspace

The landing page has the strongest editorial first impression: a large mixed serif/sans headline, deep forest green and a warm bookshop preview. The installation command and Copy action are visible. The visual hero leads attention toward the bookshop, while the actual workspace entry is a smaller link. My first reaction noted that directional tradeoff before entering the workspace. See the [entry](H-entry-first-look.png) and [phone entry](H-entry-first-phone.png).

The workspace itself is a restrained blue-gray inbox. Conversation list, subject and reply composer are easy to infer, with three understandable top-level sections. Its clarity is stronger than its personality. On the phone, the compact section chooser saves space. On a short document screen, a focused editor hides global navigation and exposes a back button; the actual Back to documents route restores section switching.

I authored a complete document and a full reply to James, archived the conversation, and used Undo. A separate pending reply to Priya survives scene changes and native backup. Document Undo edit restores the original full body. An offline document addition survives reload. The native workspace export restores 12 conversations, seven notes, replies, the pending reply, IDs, ordering and selected note into a fresh browser context. The context initially contains the product’s seed examples but no authored review data; native import explicitly replaces that workspace. [Roundtrip](H-roundtrip.json), [restored pending reply](H-imported-reply-draft.png), and [offline document](H-offline-document.png) show the result.

A separate final probe leaves a long document title/body revision unsaved, exports it, imports it into another fresh context, and re-exports. The full workspace is equal, the nonempty document draft is present, and both title and body match in the actual editor. [Draft roundtrip](H-unsaved-document-roundtrip.json) and [restored unsaved document](H-unsaved-document-imported.png) establish that draft ownership extends beyond the pending reply.

Documents and Inbox both complete full-length input/save or reply actions at all five sizes under enlarged text. Analytics exports the 30-day CSV and changes to seven days at every size. Its CSV has 30 data rows and keeps the missing November 25 resolved/reply values empty. At 320px the table needs horizontal scrolling and the 30-day native-select text is cramped. The native control still operates. [Documents](H-documents-viewports.json), [Inbox](H-inbox-viewports.json), and [Analytics](H-analytics-viewports.json) provide the complete ledger.

The entry’s Copy action copies the exact visible installation command at all five sizes under enlarged text. The command was copied, not executed during phase 1. [Entry operations](H-entry-viewports-verified.json) and [copied command](H-entry-390x420-2x-copy.png) preserve that distinction.

I would use the local Documents section and this portable demonstration workspace. The supplied Inbox and Analytics are visibly demo workflows. The overall 85 reflects excellent continuity with competent workspace craft; the landing’s visual strength does not by itself make the complete workspace world-class.

## Enlarged text: what was actually measured

The five viewports were **1440×900, 1024×768, 390×844, 320×568 and 390×420**. The test snapshots each HTMLElement’s original computed font and line height, including the HTML root, then applies explicit doubled pixel values to each element. It is not root-only zoom. Native appearance is preserved.

| Surface | HTMLElement count per snapshot | Font sizes doubled | Originally numeric line heights doubled | Native controls still reporting normal |
|---|---:|---|---|---:|
| A | 328 | All | All | 5 selects |
| P | 242 | All | All | 1 select |
| G | 143 | All | All | 0 |
| H Documents | 183–184 | All | All | 0 |
| H Inbox | 150–162 | All | All | 1 select |
| H Analytics | 300 | All | All | 1 select |
| H entry document | 195 | All | All | 0 |

For an original computed line height of `normal`, there is no numeric original value to double. The probe records a requested numeric line height based on a 1.2× font surrogate, doubled. Chromium continues reporting `normal` for native selects even with the inline request. Every raw row retains the original value, requested value, actual computed result, appearance and geometry. Exact numeric doubling of these native `normal` results is not claimed. The [coverage ledger](font-coverage-ledger.json) links to 35 complete original metric files.

One earlier isolated A measurement probe temporarily used appearance normalization. It was reset by reload, with no formal screenshot or data-saving task in that state. Formal files ending `-2x-native.json` and associated task screenshots preserve the product’s original controls.

## Failures, corrections and publication

Seven actual worker failures are retained with raw error traces: a hidden mobile list assumption, a menuitem/button mismatch, a lost course selection assumption, a dynamic return label, an ambiguous Documents text selector, a short-editor global-navigation assumption, and one download wait whose trigger had not been clicked. The corrections use visible native routes or observed accessible roles. Additional output-extraction and initial environment corrections are listed in [failed-probes.json](failed-probes.json). The G historical-edit rejection is separately classified as the genuine product failure.

The P screenshot named `P-cancelled-and-promoted.png` retains its original premature filename. Its DOM records a still-waitlisted candidate. A later screenshot records the actual explicit promotion. No original failure or original screenshot has been replaced to make the sequence look cleaner.

The publication set includes original screenshots, first reactions, full inputs, passive event traces, commands/results/errors, native downloads, field comparisons and every original typography measurement. The [manifest](publication-manifest.json) identifies original source paths and publication paths; the [index](index.html) exposes the complete collection. Browser profiles and cookies are excluded. Process closure and final-output draining are recorded in the cleanup result.
