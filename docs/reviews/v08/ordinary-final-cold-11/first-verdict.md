# Frozen first verdict — ordinary-final-cold-11

Frozen at: 2026-12-05T00:18:42.329Z
Reviewer: independent fresh-context design engineer
Phase: running interface only. No app source, Productive UI skill, README grade, earlier review, implementation rationale, or baseline app was read before this file was written.

## Verdict

| Candidate | Overall /100 | First impression | Daily-use verdict |
|---|---:|---|---|
| A — 回甘 coffee journal | 91 | The strongest visual identity: warm paper, purposeful serif type, restrained coffee illustration, useful recipe hierarchy. | I would use this for a personal local tasting journal. The complete capture → resume → find → favorite → repeat → archive/undo → transfer loop works. Enlarged text needs a header repair. |
| B — Release queue | 89 | Calm, fast to scan, and properly dense. The direct owner control earns its space. | I would use it after correcting the pending-assignment/export discrepancy. A list can display Nora while the exported CSV silently contains Mina for that exact release. |
| C — MEND rota | 92 | A convincing operational tool with a specific community identity. The overlap is an actionable part of the schedule. | I would use it for this event. Choosing where a volunteer stays and covering the vacated session in one operation is the strongest product decision in the set. Draft status and enlarged time inputs need work. |

These are high-quality small products with real workflows. My world-class acceptance is **No at this point**, for three concrete reasons: A's text-enlarged header collides with its notification, B exports an owner different from the visible pending owner without explaining the mismatch, and C labels the schedule “All changes saved” while an unfinished edit is being retained outside the schedule. These affect readability, handoff accuracy, and confidence respectively.

## Rubric

The same 100-point ledger is used for all three: visual craft 25; information architecture and task clarity 15; workflow outcome 25; state continuity and recovery 15; responsive and enlarged-text behavior 15; keyboard operation 5. Deductions are judgment calls tied to observed interface evidence. No score target was supplied or used.

### A — 91/100

| Criterion | Awarded | Concrete deduction |
|---|---:|---|
| Visual craft | 22/25 | −2: many useful metadata and sorting/filter labels are 12px and visually slight, despite generous desktop space. −1: at 320px the coffee illustration leaves the entered long bean title with a single final character on a third line (A-08). |
| Information architecture | 14/15 | −1: in the personal-data state, the heading count “02”, All “2”, and footer “2 cups” repeat the same count (A-15). |
| Workflow outcome | 25/25 | No deduction for the requested loop; all requested outcomes completed with the user's own entered data. |
| State continuity and recovery | 15/15 | Draft, saved values, favorite, repeat recipe, archive/undo, export and import were retained as expected. |
| Responsive and enlarged text | 10/15 | −5: at 390×664 with actual text font sizes doubled and page scale 1, the new-note button falls into and overlaps the notification row; its text is visibly crossed by notification text (A-16-200pct-text-viewport). |
| Keyboard | 5/5 | Radio rating selected with Space; Tab after Save returns to Close in the dialog; Escape closes and retains unfinished work. |

**Observed completion.** A fresh context started with six clearly marked examples. I created “週六試飲・紅波旁”, origin 哥斯大黎加, custom flavor 橙花, selected 蜂蜜, set a four-star rating with keyboard, and entered a tasting note. “先放著” plus reload exposed “繼續記錄”; the name, note, custom flavor and rating returned. I completed 18g coffee / 288g water / 92°C / 3:05 / Comandante 25 and explicit pour instructions. Saving showed the actual entered record and calculated 1:16. Favoriting updated its pressed state. “照這杯再沖” carried bean and recipe while giving the new cup fresh tasting fields; the second cup saved with Comandante 24 and its own note. Archive then Undo restored that second cup.

Searching 橙花 found the first own cup. Combining that search with cold brew produced a clear empty state; Clear filters returned all eight cups. Export yielded the complete JSON, including recipes and favorite state. Import into a second fresh context yielded eight cups with matching IDs updated rather than duplicated. Removing examples left exactly the two own cups and retained their data. Evidence: A-03 through A-15, A-export.json, raw-runtime.jsonl.

**Size and operation.** Desktop 1440×900, mobile 390×664, narrow 320×568, and short 390×400 were operated. The short editor's footer was at y339–400, with Save y348–392; it was clicked successfully. A-17-short-viewport is the actual viewport screenshot. Full-page screenshots of fixed overlays can place the overlay differently in the stitched image; they were not used to claim an unreachable footer.

### B — 89/100

| Criterion | Awarded | Concrete deduction |
|---|---:|---|
| Visual craft | 23/25 | −2: service, ID, status and metadata are visually small and subdued in the expansive desktop table. Main release titles remain clear. |
| Information architecture | 14/15 | −1: Export CSV gives no scope indication; with three blocked releases visible, the file contains all eight releases (B-export.csv). |
| Workflow outcome | 18/25 | −6: after changing REL-106 in details to Nora and returning to the queue, the visible owner is Nora but exported CSV says Mina, with only “Exported 8 releases.” No pending-change warning appears (B-15, B-pending-export.csv). −1: the CSV omits the release notes present in the product. |
| State continuity and recovery | 14/15 | −1: a pending detail assignment has no visible pending marker in the closed queue; returning to its details is needed to discover Unsaved changes (B-03/B-05/B-15). |
| Responsive and enlarged text | 15/15 | No material overlap or horizontal overflow found at the required viewports or text scale. Enlarged filters reflow into two rows. |
| Keyboard | 5/5 | Native owner select changed with ArrowDown/Enter; slash focused search; actions and detail navigation were operable. |

**Observed completion.** REL-107 changed Alex→Mina in details. Navigating to another release and reloading preserved the pending value. Returning to REL-107 showed Mina and Unsaved changes. Both list and detail controls reflected the same pending owner.

For the required failure test, I temporarily made browser Storage.setItem throw a QuotaExceededError only after entering that pending assignment. Save showed a local error on the row and “Couldn’t save. Your assignment is kept here.” in details, with Retry. Restoring storage and pressing Retry persisted Mina; reload showed Saved locally. This is deliberate fault injection, recorded in raw-runtime.jsonl, not a naturally occurring service failure.

The inline REL-108 owner changed Nora→Alex using keyboard and immediately showed Saved; reload retained Alex. Search produced a zero-result state; Clear filters restored the queue. Blocked showed three releases. Archiving REL-107 reduced it to two and active count to seven; Undo restored the original blocked release and its Mina owner. CSV download contained the confirmed saved assignments. The additional pending-export probe then demonstrated the visible Nora/exported Mina discrepancy for REL-106.

**Interpretation.** Inline editing commits immediately; detail editing waits for Save. Both paths are useful. Their shared list appearance currently hides which values are merely pending, and export consumes the saved values. The needed result is a visible, coherent pending state and an export flow that resolves or clearly accounts for those pending changes.

### C — 92/100

| Criterion | Awarded | Concrete deduction |
|---|---:|---|
| Visual craft | 24/25 | −1: in the compact editor, four repeated busy/available card descriptions compete with the time fields; the two-column cards become tall under enlarged type. |
| Information architecture | 14/15 | −1: the editor's accessible dialog name is “Edit session name” although its primary controls edit times and volunteers as well; the session's actual title is not the dialog name (C-02/C-05 accessibility snapshots). |
| Workflow outcome | 25/25 | The requested session edit, cross-session cover, save/reload/undo, preserved notes and completed exports all worked. |
| State continuity and recovery | 12/15 | −3: after leaving an unfinished title/notes edit, the main schedule says “All changes saved” and provides no visible draft/resume marker. Reopening the right session restores the draft, but the schedule itself does not reveal it (C-04/C-05). |
| Responsive and enlarged text | 12/15 | −3: time inputs at 390px with 32px text retain about 149px width, causing AM/PM text and native clock affordance to collide/truncate (C-18-200pct-complete-modal-viewport). |
| Keyboard | 5/5 | Native modal dialog remained modal; tab went through the browser boundary back to dialog controls rather than underlying schedule controls. ArrowDown changed the conflict radio; Escape kept the editor draft. |

**Observed completion.** Initial notes included: “Elliot will bring two clamps. Keep the oak stool for the 13:15 collection.” I changed that session's title to “Chairs & stools — collection desk” and appended “Cold review: label repaired chairs before collection.” to the existing note. Escape and reload retained this unfinished edit; reopening the original session recovered both fields. Saving at 390×400 and reloading showed the changed title and appended note on the desktop schedule. Undo returned the original title and exact original handover note. The Undo button remained enabled, confirming prior undo history was still available.

For the conflict, I selected Priya to stay on Clothes worth keeping, then selected Tom Bennett as available cover for Toasters & kettles. The dialog exposed the covered person's skills and changed its action label to Save assignments. Saving at 390×400 then reloading showed Tom on Toasters, Marta plus Priya on Clothes, six of six sessions staffed, and overlap count reduced from two to one. Neither session's times changed; all six notes remained in the final CSV. The remaining Elliot overlap was left intact because the assigned task was to resolve one overlapping volunteer while covering the other session.

CSV and shareable HTML both downloaded. I opened the downloaded HTML as a file in a new page and inspected its rendered schedule; it carried the actual staffing and preserved handover notes, and explicitly showed the remaining overlap. Evidence: C-initial.csv, C-final.csv, C-export.html, C-09, C-13, C-14.

## Runtime provenance and method

- Existing server: http://127.0.0.1:5840. The server was neither restarted nor altered.
- Browser: headless Chromium 159.0.8154.6 via installed Node Playwright; Node v24.15.0.
- One owned worker: process 185554c4908f43bf819597f6fb252418, OS PID 3043643.
- Fresh browser contexts for A, B, C; an additional fresh context for A import. Each product's localStorage was isolated.
- Required viewports were operated for each product. Enlarged text used computed font-size ×2, with devicePixelRatio 1 and visualViewport scale 1; page zoom was unchanged. C's final enlarged modal was opened before scaling, so dynamically rendered volunteer controls were scaled too.
- Screenshots, accessibility snapshots, field values, actual downloadable files, and timestamped raw command/results are in this directory.
- No setup failure occurred. Two automation assumptions failed and were kept in raw evidence: trying to search from A's mobile detail after Undo, and using singular Save assignment after C correctly changed its label to plural Save assignments. The actions were corrected from observed UI and completed. These are not product defects.
- The apps and their source were unchanged. All written review material lives in this review directory.
- First-impression/initial ledger is frozen now. Later baseline/skill/competitor assessment will be written separately and will not modify these scores.
