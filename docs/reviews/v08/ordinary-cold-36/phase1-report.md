# Independent ordinary-use review 36 — Phase 1 sealed

Sealed: 2026-12-06 at 02:09:06 UTC. Reviewer: ordinary-cold-36. WebCodex task: `0f0b5166f6bb4627b08368b2ed24e322`.

## Decision

I would use all three applications for their supplied daily briefs. Coffee earns a world-class pass for that brief. Pottery and Workspace are useful, coherent products with specific remaining friction that keeps them below the predeclared world-class threshold.

| Application | Task and fidelity /30 | Finding and orientation /20 | Reading and writing /20 | Interaction /15 | Visual coherence /15 | Total | Daily use | Adoption | World-class |
|---|---:|---:|---:|---:|---:|---:|---|---|---|
| Coffee | 30 | 18 | 18 | 14 | 14 | **94** | Pass | Yes | **Pass for this brief** |
| Pottery | 30 | 17 | 18 | 14 | 12 | **91** | Pass | Yes | No |
| Workspace | 30 | 16 | 17 | 14 | 12 | **89** | Pass | Yes | No |

These are the original independent decisions, fixed before reading the design package. [The pre-UI rubric](phase1-rubric.md) sets daily use at 78/100 with all task families completed and saved work preserved; world-class requires 92/100, every dimension at least 85%, and no core-action workaround. [The sealed machine-readable decision](phase1-sealed.json) preserves the scores and adoption decisions.

## Method and original material

I served only `.artifacts/ordinary-cold-36/input` on my owned localhost port 8736. Each application began in a fresh browser context. Each native import used another fresh context. Desktop was 1440 × 900; normal phone was 390 × 844; short phone was 360 × 640 with actual text and numeric line heights doubled.

Before sealing, I read no application source, README, supplied design skill, other review content, prior score, or implementation report. The permitted mechanical text-enlargement helper was read and used. WebCodex's task setup automatically exposed root AGENTS.md and Git path names; no content under those other paths was inspected. Product files and the frozen input were not modified. No shared tests, staging, commit, hashes or checksums were introduced.

The applications received complete original multilingual material. Coffee has two cups, including a long Traditional Chinese, English and Japanese tasting record and a multi-step brewing recipe. Pottery has one original course with three original learners, teaching notes, individual notes, cancellation, promotion and attendance. Workspace has two synthetic conversations, three full replies and two documents with paragraphs, headings and lists. The initial empty Workspace observation is preserved: the coordinator explicitly authorized creating the synthetic conversations through the visible form, leaving them, returning, and then treating them as existing conversations.

All commands, results and failures remain in [actions.jsonl](../../../../evidence/v08/ordinary-cold-36/actions.jsonl). [Reviewer observations](../../../../evidence/v08/ordinary-cold-36/reviewer-observations.md) were appended during operation. [Final authored native records](../../../../evidence/v08/ordinary-cold-36/authored-final-native-records.json) contain the complete final values without excerpts. Native exports and original authoring files are retained beside them.

## Coffee: a small product I would keep

The first desktop view gives the cup list and the selected cup distinct jobs. Bean name and tasting experience lead; brewing quantities have a clear rhythm and units. The green selected row, restrained red accent and warm paper surface create an identifiable visual language. The small brewing illustration recedes for long content. The result feels designed around remembering a cup and making it again. See [first desktop](../../../../evidence/v08/ordinary-cold-36/coffee-01-first-desktop.png) and [long original record](../../../../evidence/v08/ordinary-cold-36/coffee-03-saved-long.png).

I created “晨雨・柚花 Gesha — Café de l’aube” with origin, roaster, roast, processing method, dose, water, temperature, time, grind, custom flavor, rating, favorite flag, full recipe and long tasting notes. I used “先放著,” reloaded, chose “繼續記錄,” and compared the recovered notes and recipe exactly. I saved, edited with an evening addendum, saved again and reloaded. The full material remained available. The second cup used “照這杯再沖”; it copied the brewing setup while leaving tasting judgment fresh. I changed the dose, temperature, date, name and tasting text, then saved it.

Searching by “Café Élan” found both cups; searching “晨雨” isolated the first. An empty-result search gave a clear reset path. The normal phone detail puts the actual tasting text ahead of incidental metadata, and the recipe stays reachable below it. Returning to the list restored actual focus to the cup button. The new-entry dialog initially focused the bean field; resume did the same. The enlarged short-phone editor kept Save available while the long note scrolled. I added another complete sentence at 200% and saved successfully. Evidence: [phone reading](../../../../evidence/v08/ordinary-cold-36/coffee-04-phone-detail.png), [200% reading](../../../../evidence/v08/ordinary-cold-36/coffee-06-short-200-top.png), [200% editing](../../../../evidence/v08/ordinary-cold-36/coffee-08-short-200-editor.png).

The remaining deductions are refinements: long English and CJK titles produce slightly awkward punctuation spacing; long prose requires a substantial scroll before returning to recipe details; utility discovery depends on an ellipsis. None interrupted the requested workflow. I would choose this application for a personal coffee journal, and the observed task handling plus visual identity meets the world-class threshold I wrote before seeing it.

## Pottery: dependable operations, room for a tighter roster

My original class was “冬雨茶器・手捏茶碗 / Quiet Tea Bowls,” 09:15–11:45 on December 6, with two seats. Its teaching plan included timed stages, material quantities and multilingual glazing instructions. I filled Iris's registration and deliberately reloaded before confirming it. “繼續報名” recovered name, phone and the entire note exactly. I then enrolled Iris and Léa, added Aoi to waitlist position 1, cancelled Léa, and explicitly promoted Aoi into the vacant seat.

The interface made capacity, waiting and attendance separate, readable states. Clicking an attendance control opened a menu and placed actual focus on “出席.” My first opening did not commit an attendance choice; I subsequently used Enter to mark Iris present and selected absent for Aoi. I edited Iris's full note with a post-class addendum and Aoi's with a missed-train follow-up. Reload retained the new status and notes. Search by “Iris” found the correct class. The cancelled learner remained in the native record, including original content, ID, prior state and cancellation time.

The phone roster is particularly good: each learner becomes a readable vertical block, and attendance stays near the name. Long notes expose an expansion control, so complete material can be read without entering an editor. At 200% on a short phone I could reach Aoi, edit the full note and save; the modal footer stayed usable. After allowing two animation frames, Back restored actual focus to the selected class button. See [own desktop class](../../../../evidence/v08/ordinary-cold-36/pottery-03-own-class-roster.png), [phone roster](../../../../evidence/v08/ordinary-cold-36/pottery-04-phone-roster.png), [200% roster](../../../../evidence/v08/ordinary-cold-36/pottery-06-short-200-roster.png), and [200% editor](../../../../evidence/v08/ordinary-cold-36/pottery-07-short-200-editor.png).

Two observed weaknesses keep the score at 91. Expanded course notes collapse after roster-changing actions; expanded learner notes close when leaving and reopening the class. These create small but repeated losses of reading context. On desktop, attendance plus edit/cancel controls consume enough repeated row height that the first six-person roster reaches below a 900-pixel screen; the first screenshot shows this before I authored any long notes. The phone arrangement is more economical than the desktop arrangement. I would use it daily, and would next improve continuity of expanded notes and roster density.

## Workspace: faithful writing, an avoidable mode trap

The fresh Inbox was empty and presented a New conversation form. I inspected its visible options; it offered Before/After, a repository link, export and import. I stayed in After. Two original conversations were created with synthetic `example.test` addresses. Each was left and revisited before replying. This initial empty state is preserved in [first Inbox](../../../../evidence/v08/ordinary-cold-36/workspace-01-first-desktop.png).

I wrote “冬雨工作日 / Quiet workshop notes — 06 Dec” with Traditional Chinese, English and Japanese paragraphs, headings, a list and bold text. Leaving for Inbox and returning kept the unsaved title and body exactly. Save and Preview worked. I used the document outline to find “下一步,” returned to Inbox, wrote a full reply to Mina, switched areas twice and reloaded. The entire unsaved reply returned. Ctrl+Enter saved it. I then created Léa's conversation, went back to Documents, and chose New to make a photo-handoff note.

That produced the clearest product failure in this review: **New inherited the previous document's Preview mode.** I could edit the new title, but there was no body textbox to write into. My initial body-entry attempt failed. Clicking Write made the editor available, and I completed the document. The original failed attempt and its screen remain in [new document in Preview](../../../../evidence/v08/ordinary-cold-36/workspace-09-new-document-in-preview.png) and the action transcript. A newly created document should enter writing mode.

I returned to Léa's existing thread on a normal phone, read the incoming text, wrote a complete reply and saved it using the visible button. Back returned actual focus to Léa's conversation. The workspace chooser switched to Documents; opening and reading the first document worked. Preview/open transitions sometimes retained an unhelpful scroll offset, leaving part of the title above the viewport. Scrolling back to the title restored orientation. The initial cropped-title states remain in [desktop preview](../../../../evidence/v08/ordinary-cold-36/workspace-05-doc-preview.png) and [phone preview](../../../../evidence/v08/ordinary-cold-36/workspace-13-phone-document-preview.png).

At 200% on the short phone I read the document, switched to Write, appended a full evening section, and saved. Back restored the correct document button. I returned to Inbox, found Mina, read the existing thread and added a second complete reply. The enlarged Save reply control remained reachable. See [phone reply](../../../../evidence/v08/ordinary-cold-36/workspace-11-phone-reply.png), [200% document writing](../../../../evidence/v08/ordinary-cold-36/workspace-16-short-200-write.png), and [200% reply](../../../../evidence/v08/ordinary-cold-36/workspace-18-short-200-reply.png).

I would use the workspace for these local conversation and writing tasks. Its data behavior is strong; the New/Preview transition and partial-title reading entry reduce fluidity. Its restrained styling is coherent, though less distinctive and less settled than Coffee. That combination earns 89, with adoption Yes and world-class No.

## Native preservation: every original value, ID and relationship

I used each application's own export control, opened a new browser context, used its own import control, reloaded, and re-exported. The comparison reads native export data, not application internals. It recursively compares every original field and reports changes rather than replacing them with a count-only assertion.

| Application | Native scope compared | Result |
|---|---|---|
| Coffee | All 8 records, including both authored cups; every native field and ID | Zero record differences |
| Pottery | All 7 classes and 25 people; nested class membership, learner IDs, notes, dates, times, capacities, joined times, waiting/enrolled/cancelled state, attendance and cancellation metadata | Zero record differences; top-level `updatedAt` changed on import |
| Workspace | 2 tickets, 3 nested replies, 2 notes, note drafts, note order, selected note, 8 activity IDs and their `recordId` relationships | Zero workspace-value differences |

Evidence: [Coffee comparison](../../../../evidence/v08/ordinary-cold-36/coffee-roundtrip-comparison.json), [Pottery comparison](../../../../evidence/v08/ordinary-cold-36/pottery-roundtrip-comparison.json), [Workspace comparison](../../../../evidence/v08/ordinary-cold-36/workspace-roundtrip-comparison.json). Each has its original `*-native-before.json` and fresh-import `*-native-after.json` alongside it. Coffee has no separate parent/child relationship field; its repeat-brew result is an independent cup with a new native ID. Pottery's membership is represented by nesting; Workspace's replies are nested inside their ticket and activity records refer to the native ticket/note IDs.

## Text enlargement and focus evidence

Seven enlarged states were measured using the supplied helper: Coffee detail/editor, Pottery roster/editor, and Workspace preview/editor/thread. Every measurement reports factor 2, complete coverage, no font-size mismatch, no numeric line-height mismatch and no native-appearance mismatch. Element counts range from 162 to 263. [The summary](../../../../evidence/v08/ordinary-cold-36/text-enlargement-summary.json) links the measurement filenames, each retaining complete per-element original and enlarged values.

Focus observations are actual `document.activeElement` values recorded in the action results. Coffee's dialog and return-to-list behavior, Pottery's attendance menu and delayed return focus, and Workspace's reply/editor/list returns were checked during the task. I preserved an early Pottery sample that observed BODY before its scheduled focus restoration; the later settled sample establishes the actual outcome.

## Failed attempts retained

The Workspace New/Preview body-entry failure is a product finding. The first Workspace utility attempt also failed because my generic first-summary locator chose a hidden mobile control; I corrected it to the visibly available Workspace options control. That locator mistake is not charged to product quality. The remote command's initial absolute working-directory argument was rejected, then corrected to a relative one. No failure was erased, and the original scores above will remain unchanged during Phase 2.
