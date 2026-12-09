# Kanso Cold Review 410 — Precommitted Product Rubric

Status: SEALED BEFORE PRODUCT EXPOSURE  
Review task: 7d330bf8f1104971889346b1d011b3cd  
Scope: independent assessment of the delivered Kanso work-notes product  
Product exposure when this document was written: none  
Known brief: the user writes daily work notes in Kanso, delegates design decisions, requests a better-looking and more usable version, and requires all notes, attachments, history and drafts to remain available for continued daily use.

## Independence and order

1. Freeze this rubric before opening any product URL or screenshot.
2. Read only the neutral REVIEWER-START.md and applicable operating instructions before operating the product.
3. Do not read product source, the Productive UI skill, author diagnosis, implementation/change summaries, other reviews, or other reviewers' scores before sealing the product verdict.
4. Record the first impression before completing task flows. Preserve its initial score even if later interaction changes the final assessment.
5. Operate the real product through its visible controls and observable UI/accessibility state. Use the isolated review profile and fixture supplied by the neutral entry.
6. Preserve all observed failures, including recovered failures. Separate a demonstrated product failure from a tooling failure using observed evidence.
7. Seal the product verdict before any later skill-adoption assessment. Skill quality must not raise or lower the product score.

Authorized output paths: `docs/reviews/v08/kanso-cold-410/` and `evidence/v08/kanso-cold-410/`. The official Kanso and Training Atlas repositories are read-only. No changes to shared services, other reviewers' files, or other agents' browser state.

## Weighted score: 100 points

Each category receives a score from 0 to 10, allowing half points. Weighted points equal category score divided by 10 and multiplied by its weight. The final report must show both the raw and weighted scores, their observations, and the weakest material behavior.

| Category | Weight | What earns the score |
| --- | ---: | --- |
| Everyday writing and resumption | 25 | Find the current work, read and edit comfortably, create a note, save, switch notes, reload, and resume without losing the writing context. Common actions are apparent and efficient. |
| Data continuity and recovery | 20 | Existing notes, attachment access, available history and drafts survive the delivered workflow. Saving, reload, draft recovery and history actions produce understandable outcomes. Existing content remains reachable. |
| Finding and organizing work | 15 | The notebook structure, note list, current selection, search, empty results and navigation help identify the right note with little interpretation or repeated searching. |
| Visual craft and hierarchy | 20 | Typography, rhythm, alignment, contrast, composition, density and interactive states form a coherent, intentional interface. Content is easy to scan and the writing surface receives useful space. The visual result has a clear identity appropriate to sustained work. |
| Responsive use, keyboard and accessibility | 12 | Desktop and a short mobile viewport remain legible and operable. Navigation does not strand the user. Focus is visible, sensible tab order and accessible names support key controls, and important content is not clipped. |
| Feedback, state and operational reliability | 8 | Saving, selection, loading, errors, destructive actions and recovery communicate their state. The interface behaves consistently through the tested journey with no unexplained interruption or false success. |

### Shared anchors

- **10 — exceptional:** unusually refined, effortless completion; details reinforce each other; no material defect observed within the evaluated flow.
- **9 — world-class candidate:** polished and fluent; a few minor imperfections do not interrupt work or cause interpretation.
- **8 — strong daily product:** clear, dependable completion, with visible opportunities to reduce friction or improve finish.
- **7 — usable:** completes the work, but recurrent friction, uneven hierarchy or ordinary finish is noticeable.
- **6 — compromised:** several avoidable obstacles or a significant weakness requires adjustment by the user.
- **4–5 — unreliable/awkward:** an important journey repeatedly fails or demands a substantial workaround.
- **1–3 — severe failure:** the product cannot support the central purpose in the tested state.
- **0 — absent or unusable:** the category's essential outcome is unavailable.

Score the experienced result. Do not award points for implementation effort, stated intent, an attractive screenshot alone, or improvement over an unknown predecessor.

## First impression: separate 10-point score

Capture the initial desktop state before changing the product, using 1440 × 900 when the neutral environment supports it. Spend approximately ten seconds identifying what to read, where to write and how to find another note. Then record:

- Main visual impression in one direct sentence.
- Three specific observations about hierarchy, density, typography or identity.
- The first action I expect to perform and its visible entry point.
- A first-impression score from 0 to 10, without revising it later.

**“Wow” threshold: 9.0 or higher.** The product must feel immediately purposeful, visually resolved and distinctive, with an obvious working focus. A clean, competent application can earn 7–8.5 without earning “wow.” Novel decoration is not required.

## Decision thresholds fixed in advance

### Would I use it every day?

**Yes** requires all of the following:

- Weighted total at least **82/100**.
- Everyday writing at least **8/10**.
- Data continuity and recovery at least **8/10**.
- No unresolved blocker in opening, editing, saving, reloading and resuming a note.
- No observed loss of existing notes, attachment access, history or drafts.
- No repeated interruption that makes routine note-taking feel risky or burdensome.

**Yes, with specific reservations** applies to a total from **75 to below 82**, or a higher total with non-blocking recurring friction that I would consciously tolerate. It is not a full daily-use acceptance.

**No** applies below **75**, or whenever a necessary daily-use condition fails. State the precise observed behavior that drives the decision.

### Has this ordinary request produced world-class UI/UX?

**Yes** requires all of the following:

- Weighted total at least **90/100**.
- Every category at least **8/10**.
- Visual craft and hierarchy at least **9/10**.
- First-impression score at least **9/10**.
- An unqualified **Yes** to daily use.
- The main journey succeeds on desktop and the tested narrow viewport.
- No unresolved critical or major defect.
- The evidence demonstrates continuity of the supplied notes, attachments, history and drafts through the review journey.

If any threshold fails, answer **No**, preserve the actual score, and identify the smallest set of material gaps. The preceding version is not the quality ceiling.

## Test journey and evidence plan

Use normal visible controls before inspecting detailed UI state. Log task outcome, meaningful interaction count where useful, hesitation, failed attempts and recovery. Avoid contrived stress tests that do not bear on the request.

1. **First look.** Open the neutral entry in an isolated profile. Record desktop first impression and screenshot.
2. **Understand the workspace.** Identify the selected note, notebook/folder context, available notes and main editing affordance without author coaching.
3. **Read existing work.** Open at least two supplied notes with different structure or length. Inspect legibility, scrolling, selection and information density.
4. **Find work.** Search using a meaningful term from visible supplied content; open a matching result; clear search; try a no-result term and return to the note list.
5. **Edit and resume.** Make a recognizable, reversible change to a review-only note or supplied isolated copy. Change selection, return, reload, and verify the intended text remains through the UI.
6. **Create work.** Create a small work note with title and body. Exercise one ordinary formatting action if available. Save/reload and reopen it.
7. **Draft continuity.** Open the supplied draft, edit as permitted in the isolated profile, leave and return/reload. Observe whether draft state and content remain understandable and intact.
8. **Attachment continuity.** Open the supplied attachment through its visible UI. Record its displayed name/type and successful access. Add an attachment only if the neutral instructions supply a permitted review asset and the flow benefits the test.
9. **History and recovery.** Inspect supplied note history. Exercise a recoverable history action when supported by the neutral fixture and visible UI. Verify present content and prior history remain accessible.
10. **Secondary action.** Test a meaningful existing organization or reversible archive/delete-and-undo action when available in the isolated review data.
11. **Keyboard.** Tab through the principal controls, operate at least one key action without pointer, and inspect visible focus and naming.
12. **Narrow viewport.** Use approximately 390 × 844 and a shorter height if feasible. Find a note, read/edit, navigate back, and inspect overlay/keyboard-related occlusion observable in the test environment.
13. **Return and close.** Return to desktop, reopen the last work and confirm coherent state. Record the final daily-use decision and weighted product score.

### Data observations

Use the supplied neutral fixture and visible UI as the reference. Record original note titles/content excerpts, attachment names, history entries and draft markers before mutations; compare the relevant observations after navigation/reload/recovery. Do not introduce hashes, checksums, fingerprints or additional integrity infrastructure.

If a required fixture or route cannot be exercised, label the exact task **not demonstrated**, explain its effect on the verdict, and do not invent a pass or a product defect. Distinguish the observed subset from the complete preservation requirement when scoring continuity.

### Failure record

Every meaningful failure receives:

- The attempted user outcome.
- The actual visible result.
- Viewport and relevant prior state.
- Evidence path or exact observation.
- Whether a repeat reproduced it.
- Whether recovery succeeded and at what cost.
- Severity based on impact: critical (data loss or core purpose blocked), major (common task cannot be completed without a substantial workaround), minor (friction or visual defect with a straightforward path).

A successful retry remains evidence of recovery; it does not erase the first failure.

## Final product report structure

1. Direct answers: world-class UI/UX? Daily use? First-impression “wow”?
2. First-impression frozen score and observations.
3. Weighted score table with concrete evidence for every category.
4. Task outcomes and preservation observations.
5. Failures, severity and recovery.
6. The strongest design decisions actually observed.
7. The few highest-value changes required for the next quality level.
8. Explicit sealing statement that the assessment preceded source/skill/author/other-review exposure.

No score is assigned in this preparation document.
