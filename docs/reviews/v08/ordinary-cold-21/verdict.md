# Independent first-use review — phase 1

Reviewer: ordinary-cold-21. Date: 2026-12-05 UTC.

## Verdict

**A and G meet my declared world-class acceptance threshold. P is a good daily tool with weaker finish. H has an excellent presentation layer and a less mature working UI.**

| Candidate | Score / 100 | Would I adopt it daily? | World-class UI/UX for a recipient without design expertise? |
|---|---:|---|---|
| A — 回甘, coffee notes | **93** | **Yes**, for a personal brewing journal | **Yes** |
| P — 土間, pottery roster | **89** | **Yes**, for a small class roster | **No** |
| G — 借光, gear lending | **92** | **Yes**, for a small crew's equipment handoffs | **Yes** |
| H — Productive UI homepage + Stillwork workspace | **82** | **No** as my daily workspace in its present layout | **No** |

The rubric was declared before opening the products. Its acceptance rule is at least 90/100, with no blocking essential task and no silent loss of meaningful work. Scores are the sum of six independently recorded categories; there is no additional score ceiling.

| Criterion | Maximum | A | P | G | H |
|---|---:|---:|---:|---:|---:|
| Core task completion | 28 | 28 | 28 | 28 | 26 |
| Preservation and recovery | 22 | 22 | 22 | 22 | 22 |
| Identification and navigation | 15 | 13 | 12 | 13 | 11 |
| Visual quality and identity | 15 | 13 | 11 | 12 | 13 |
| Responsive and inclusive use | 15 | 13 | 12 | 13 | 7 |
| Daily efficiency | 5 | 4 | 4 | 4 | 3 |
| **Total** | **100** | **93** | **89** | **92** | **82** |

Every product saved the meaningful long data I entered, completed an offline write/reconnection, produced an actual downloaded file, and restored the relevant state through its import UI in a newly created context with empty browser storage. No page errors, console errors or failed requests were recorded by the attached listeners during the observed flows. The meaningful deductions concern discoverability, hierarchy, density and layout behavior.

## A — 93/100

The first screen immediately reads as a coffee journal. Warm paper, dark green selection, serif bean names, rust-colored action buttons and the brewer illustration create a coherent identity. It stays recognizable after replacing short samples with a long mixed-language bean title.

I entered:

> 台南清晨的第二杯｜Ethiopia Guji Buku Sayisa washed — jasmine, bergamot & a patient finish

The record included an original bilingual tasting narrative, a custom honey-black-tea flavor, four stars, origin and roaster, 18 g / 285 g / 92°C / 3:10, a long grinder description and a repeatable pour recipe. Closing the draft, reloading and continuing preserved it. Save/reload preserved the complete record. An offline tasting addition survived reconnect/reload.

The repeat-brew action copied the useful recipe and bean data while clearing the new tasting/rating fields. Archive followed by Undo restored the record. The actual export restored seven notes in a new context, including the long title, body and offline addition. An invalid backup showed a clear message while retaining the existing notes.

At all five widths the page reflowed without horizontal document overflow. On the 390x420 viewport at 200% type I could still complete Save. Keyboard focus was visible. The weakness is vertical cost: a long enlarged title pushes brewing information far down the mobile page. The main list also clips long names, while edit/archive depend on icon recognition. Secondary provenance and recipe labels look small and quiet beside the headline.

**Deductions:** navigation 2; visual finish 2; enlarged-type reading efficiency 2; daily long-name handling 1.

Key evidence: [saved long record](../../../../evidence/v08/ordinary-cold-21/A-saved-reload.jpg), [fresh import](../../../../evidence/v08/ordinary-cold-21/A-fresh-after-import.jpg), [repeat brew](../../../../evidence/v08/ordinary-cold-21/A2-repeat-brew.jpg), [320px enlarged type](../../../../evidence/v08/ordinary-cold-21/A-detail-320x568-200pct.jpg), [short-screen save](../../../../evidence/v08/ordinary-cold-21/A-short-form-saved-200pct.jpg), [archive undo](../../../../evidence/v08/ordinary-cold-21/A2-archive-undo.jpg).

## P — 89/100

The course/date list and roster are understandable immediately. Capacity, enrolled students and waitlist are visually separated, and the registration action is easy to find. The bowl mark and earthy palette give the tool some character, while the main course card and roster remain conventional.

I created a one-person class:

> 冬日茶席器皿研究｜Hand-built tea bowls for slow weekends — 修坯、口緣與手感的小班實驗

The long course note described clay preparation, a demonstration, bilingual instruction, cleanup and drying. Back/reload preserved the draft. I enrolled Anne Lin, added Morgan Hsu to the waitlist, cancelled Anne's enrollment and explicitly promoted Morgan. I then added Jamie Chen offline to the waitlist. Reconnection and reload retained the resulting enrolled/waitlisted/cancelled states.

The actual downloaded backup imported into a new context through the visible replacement confirmation. The new context restored the long class title and notes, Morgan's enrollment, Jamie's waitlist entry and the cancelled enrollment. Invalid backup input left the roster intact. A further registration completed on the short viewport at 200% type.

My main usability reservations are the plus-shaped note expander and tiny overflow controls for management actions. The normal desktop roster is orderly, though long notes make rows bulky. At 1024px and 200% type the next-month arrow is partly clipped. I clicked it successfully and captured the January view, so this is a finish/accessibility deduction, not an unavailable action. The serial number 01 also wraps into separate digits.

**Deductions:** navigation 3; visual identity/finish 4; responsive finish 3; roster scanning efficiency 1.

Key evidence: [completed roster](../../../../evidence/v08/ordinary-cold-21/P-roster-1440x900-normal.jpg), [promotion](../../../../evidence/v08/ordinary-cold-21/P-promoted.jpg), [fresh import readback](../../../../evidence/v08/ordinary-cold-21/P-fresh-readback.jpg), [clipped month control](../../../../evidence/v08/ordinary-cold-21/P2-month-before-click-200pct.jpg), [successful next-month click](../../../../evidence/v08/ordinary-cold-21/P2-next-month-200pct.jpg), [short-screen registration](../../../../evidence/v08/ordinary-cold-21/P-short-saved-200pct.jpg).

## G — 92/100

The empty state explains the central job quickly: track whose hands equipment is in. Inline equipment creation avoids a setup detour. The loan and return flows kept a complex handoff understandable.

I entered a long bilingual borrower name and two original equipment names, including:

> Sony α7 IV 全片幅機身 — documentary field kit / smallrig cage、雙電池與快拆底板（銀色標籤 021）

The handoff note covered train-station delivery, an existing scratch, batteries, an interview schedule and return arrangements. Escape/reload restored the full unsaved loan. Saving preserved both items and the note.

I opened the return dialog, deselected the camera body, returned only the lens while offline, then reconnected and reloaded. The body remained out; the lens remained returned. The actual export was imported in a genuinely fresh context and restored the same mixed return state. I later returned the remaining body at 390x420 and 200% type; history showed both items returned. Invalid backup input preserved the imported state.

The main discoverability cost is that the prominent borrower text is static while the gear name opens detail. I first clicked the borrower and then used the underlined equipment entry. Very long underlined names also create a heavy visual stripe. At enlarged type the return button's Chinese label wraps vertically, and the mobile header expands into three navigation rows. The tested actions remained accessible without horizontal document overflow.

**Deductions:** navigation 2; visual finish 3; responsive finish 2; daily detail-access friction 1.

Key evidence: [entered loan](../../../../evidence/v08/ordinary-cold-21/G-filled-loan.jpg), [partial return](../../../../evidence/v08/ordinary-cold-21/G-partial-detail.jpg), [fresh import readback](../../../../evidence/v08/ordinary-cold-21/G-fresh-readback.jpg), [desktop enlarged type](../../../../evidence/v08/ordinary-cold-21/G-active-1440x900-200pct.jpg), [short-screen return](../../../../evidence/v08/ordinary-cold-21/G-short-return-saved-200pct.jpg), [returned history](../../../../evidence/v08/ordinary-cold-21/G-history-returned.jpg).

## H — 82/100

The homepage has the strongest presentation of the set: the book-cover composition, large typography and animated stage establish a memorable visual direction. The copy control placed the advertised installation command on the clipboard, and the workspace entry opened the working demo in a new tab.

In Inbox I searched for Maya, wrote a substantial bilingual reply, changed to Documents, returned and reloaded; the draft survived. Sending offline with Control+Enter and reconnecting preserved the reply. Archive and Undo worked.

In Documents I created:

> 山城紀錄片交接計畫｜From first interview to a quiet public screening — December field notes and decisions

The original long Markdown note included filming purpose, field schedule, handoff decisions, a screening checklist and next-meeting tasks. Save/reload and an offline addition survived. An actual downloaded note export restored the full title/body in an empty context. An invalid import retained the notes. The analytics date filter, table view and real CSV download worked; the CSV kept the missing November 25 measurements blank rather than fabricating values.

The daily editor experience is the weakest part. At ordinary desktop size the title control displays only two lines and clips the rest of the long title. The full value is preserved, but review of the primary title needs cursor travel inside that field. The outer navigation says Editor while the inner rail says Documents, with two navigation layers competing for the same jobs.

At 1024px and 200% type the document is 1201px wide: **177px of horizontal overflow**. The rail's Documents and Analytics labels spill or clip. At 320px the enlarged global navigation crowds/collides. On the 390x420 viewport the header, toolbar and footer leave very little working height. I focused the body, moved to its end, entered an additional line and clicked Save successfully; the cramped layout increases the scrolling and orientation needed for that edit.

The homepage claims four versus eight complete conversations at 1440x900. The actual measured list in this review showed **three complete rows Before and six After**. All After rows were 96.5px high inside a 655px list; the seventh extended beyond the list boundary. Before rows were 126px high inside a 422.61px list. The screenshots and exact rectangles are retained.

**Deductions:** core long-title use 2; navigation/identification 4; visual cohesion 2; responsive/inclusive use 8; daily workspace efficiency 2.

Key evidence: [homepage](../../../../evidence/v08/ordinary-cold-21/H-home-1440x900-normal.jpg), [ordinary editor](../../../../evidence/v08/ordinary-cold-21/H-editor-1440x900-normal.jpg), [1024px enlarged editor](../../../../evidence/v08/ordinary-cold-21/H-editor-1024x768-200pct.jpg), [320px enlarged editor](../../../../evidence/v08/ordinary-cold-21/H-editor-320x568-200pct.jpg), [short-screen save](../../../../evidence/v08/ordinary-cold-21/H-mobile-note-save-200pct.jpg), [fresh readback](../../../../evidence/v08/ordinary-cold-21/H-fresh-readback.jpg), [conversation measurements](../../../../evidence/v08/ordinary-cold-21/H-inbox-visible-count-addendum.json).

## Measurement and raw evidence

Initial and operational views were saved along with normal and enlarged-type matrices at 1440x900, 1024x768, 390x844, 320x568 and 390x420. These are screenshots of the running browser, not reconstructions. The review includes 149 saved screenshots. H has separate homepage and editor matrices, plus a selected-note mobile test because its resize behavior initially showed the list pane.

The type test measures every element, including HTML, sets each element's font-size and numeric line-height individually, and waits before capture. The original 30 audit files contain 7,649 element records; every font-size ratio is 2. Numeric line-height ratios are 2 for 7,612 records. Chromium native SELECT controls keep computed line-height as normal, leaving 37 original after-line values null. The appended audit measures those controls numerically: 19→37px or 21→44px, despite explicit declarations of 38px or 42px. See [typography addendum](typography-addendum.md). Original files and the original incomplete nonDouble summaries are retained.

No application source file, README, previous review, package content or competitor study informed these verdicts. The tool automatically exposed root AGENTS.md and git filenames when creating the task. UI DOM, computed styles/geometry and actual exported user data were inspected. The first font helper mechanically captured brief text from non-rendered nodes as part of its all-element log; those snippets were not used for product judgment, and the later measurement helper records no text.

The raw event log and stdout retain tester mistakes: a wrong menu role, an exact accessible-name mismatch caused by a decorative arrow, an accidental open menu covering another control, an initial screenshot of the original tab after a new tab opened, and an incorrect guessed class for row measurement. The first worker exited after an unhandled download-promise rejection caused by the locator error. I recreated the loan through the UI and completed the actual download/import. These are harness/observation mistakes and receive no product penalty. Corrections are append-only addenda.

See [criterion ledger](criterion-ledger.json), [provenance](provenance.json), [evidence index](evidence-index.json), [rubric](rubric.md), and [phase-1 freeze](phase-1-frozen.json).
