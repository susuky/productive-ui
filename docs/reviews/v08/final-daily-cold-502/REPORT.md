# Independent daily-use review: Training Atlas 500 and Kanso 497

Reviewed on 10 December 2026.

## Verdict

**Kanso 497 is the stronger everyday experience. Both products are attractive and usable; neither receives my world-class “Yes” in this review.**

Atlas makes the next training action unusually clear on its desktop home screen. Its mobile workout flow loses that clarity when completed exercise cards occupy the screen, and collapsing one card introduces an actual title/control collision. Kanso carries its calm visual language through reading, searching, editing, and quick capture more consistently. Its main remaining weakness is finding the right document in a dense workspace: the search snippets are visually small, and the narrow desktop list compresses distinguishing title detail.

These are independent reviewer judgments. I used the frozen candidates and original native data before reading any author report or other reviewer score. Scores use a 0–10 scale; 9 is the threshold I would use for a world-class result across the observed daily journey.

| Candidate | First impression | Willingness to try | Daily use | World-class score | World-class |
|---|---:|---:|---:|---:|---|
| Training Atlas 500 | 8.6 | 8.4 | 7.6 | 7.8 | **No** |
| Kanso 497 | 8.8 | 8.8 | 8.5 | 8.4 | **No** |

## What I actually used

I ran separate copies of the frozen candidates with fresh private state, imported the supplied original native archives through the product interfaces, and used the installed headed Chromium on a dedicated display. Interaction used visible controls, pointer/keyboard input, native file inputs, and the operating system save dialog.

The desktop viewport was **1440 × 900**. Mobile interaction used **390 × 844**. A **320 × 844** check inspected obvious overflow. No positive document-level horizontal overflow appeared in the captured states at these widths.

| Product | Original native import | Completed interactions |
|---|---|---|
| Atlas | 409 records, 7 files, 11 drafts | Resume the active workout; log one remaining set at desktop width; log the final remaining set and finish at 390px; reload; return to Today; open Plans; resume an existing draft; open its footer menu at 390px and 320px |
| Kanso | 38 notes, 148 versions, 25 attachments, 1 quick draft | Browse the populated workspace; search original content; open a result; append text in the desktop editor; reload and see the edit; continue the original quick draft at 390px; save it as a note with its attachment; reload and see the saved content; search at 390px; inspect at 320px; save the attachment through the native file picker |

The attachment save completed and produced an 86-byte file in private review storage. The final native file-picker action succeeded. Early selector retries and the initial wait for a browser download event were review-tool adjustments, and were not counted as product defects.

## Training Atlas 500

### Why I would try it

The [first populated Today view](../../../../evidence/v08/final-daily-cold-502/atlas-today-1440.png) presents a strong hierarchy: progress, the active session, the next exercise, its load and reps, and one obvious continuation action. Large numbers and exercise images serve the task. It feels like a training product with a clear point of view.

The active session remained usable as I moved between desktop and mobile. I recorded both outstanding sets, finished the workout, and reloaded. The existing plan draft also opened directly from the library. Its [390px footer menu](../../../../evidence/v08/final-daily-cold-502/atlas-draft-menu-390.png) and [320px footer menu](../../../../evidence/v08/final-daily-cold-502/atlas-draft-menu-320.png) remained visible and within the viewport.

### Three primary shortcomings

1. **The collapsed exercise header breaks at 390px.** After logging the final Bench Press set, I clicked its recorded-set count to collapse it. The ellipsis button overlaps the right side of “Bench”; the title is squeezed into an awkward narrow column while Rest, Previous, the add action, and estimated 1RM occupy the remaining width. This is an actual visual collision, visible in [the collapsed card](../../../../evidence/v08/final-daily-cold-502/atlas-next-exercise-390.png).

2. **Logging does not bring the next unfinished exercise into view.** After the Bench Press sets were complete, its recorded rows still filled almost the entire mobile screen. The remaining row exercise began below the fold. I had to collapse the completed card to reach the next log action efficiently. The [expanded mobile state](../../../../evidence/v08/final-daily-cold-502/atlas-workout-390.png) captures the interruption. This matters during a workout, where the next field should require very little attention.

3. **Returning home after finishing loses the immediate session context.** I finished a five-set session and then returned to Today. The prominent card offered a different, already completed ten-set session. The [completion state](../../../../evidence/v08/final-daily-cold-502/atlas-finish-390.png) and [subsequent Today view](../../../../evidence/v08/final-daily-cold-502/atlas-today-after-390.png) show the change. As a daily user, I expected the review action to keep me with the session I had just finished.

The first two issues lower the daily-use score more than the visual score. The design creates a strong invitation to train; the mobile sequence needs the same attention to the next action.

### Reproducing the collapsed-header observation

Import the supplied original Atlas archive. Open Today, choose **Continue workout**, and log the third Bench Press set. At **390 × 844**, click **3 recorded** on that exercise. The collision appears immediately. This review did not modify the candidate to investigate it.

## Kanso 497

### Why I would keep using it

The [first populated document](../../../../evidence/v08/final-daily-cold-502/kanso-import-progress-1440.png) is comfortable to read. The restrained palette, type hierarchy, line length, and persistent navigation feel coherent. The [desktop overview](../../../../evidence/v08/final-daily-cold-502/kanso-overview-1440.png) gives the existing material a clear structure without surrounding it with explanatory copy.

The full daily loop worked. Search found original content. A desktop edit survived reload. Mobile quick capture resumed the original unfinished draft, retained its attachment, and saved it as a note. The content was still present after reload and remained readable at [320px](../../../../evidence/v08/final-daily-cold-502/kanso-note-320.png). The [saved mobile capture](../../../../evidence/v08/final-daily-cold-502/kanso-capture-confirmed-390.png) is a particularly convincing everyday screen.

### Two primary shortcomings

1. **Mobile search is less comfortable to read than the documents it finds.** At 390px, the matched context is compressed into small, muted text with several dense lines per result. I could find the intended note, but comparing the snippets required more visual effort than reading an opened document. The [mobile search view](../../../../evidence/v08/final-daily-cold-502/kanso-search-390.png) is the evidence for this judgment. No pixel-size claim is made.

2. **The narrow desktop note list compresses long, similar titles.** In the [all-notes view](../../../../evidence/v08/final-daily-cold-502/kanso-all-notes-1440.png), several original titles wrap or truncate in the middle column. Folder and date metadata help, but closely related working copies still require careful reading or opening. I would want more of the distinguishing title detail while scanning this real collection.

These are retrieval and readability refinements. The observed writing, capture, persistence, attachment, and mobile navigation flows were strong. That combination earns a high daily-use score; the remaining scan effort keeps my world-class judgment below 9.

## Evidence and cleanup

Candidate provenance is recorded in the frozen [Atlas source map](../atlas-layer-500/SOURCE-MAP.json) and [Kanso source map](../kanso-list-497/SOURCE-MAP.json). The structured [results](RESULTS.json) contain only bounded outcomes, counts, and scores.

The reviewer controller exited with code 0. Its browser disconnected; all owned child process groups stopped; ports 30540, 30542, and 30543 closed; display :152 was removed. The [cleanup receipt](../../../../evidence/v08/final-daily-cold-502/cleanup.json) records those observations.

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) is the exact publication allowlist. Original archives, complete note contents, full DOM snapshots, authentication state, runtime logs, and the downloaded attachment remain private.
