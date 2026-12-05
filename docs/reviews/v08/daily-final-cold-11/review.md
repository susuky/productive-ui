# Daily-use cold review 11

**Training Atlas: 90/100. Kanso: 97/100.** Kanso reaches world-class quality in the operated long-note and linked-canvas workflows. Atlas has strong data and state handling; repeated save/reopen work and short-phone analysis still impose avoidable effort.

The scores were frozen at **2026-12-05 00:22:44 UTC**, before product source or the current Productive UI skill was read. Source inspection began at 00:23:30 UTC. Earlier reviews, scores, implementation notes and replay files were not opened.

## Scoring

| Criterion | Maximum | Atlas | Kanso |
|---|---:|---:|---:|
| Task completion | 25 | 25 | 25 |
| Continuity and return | 20 | 16 | 20 |
| Information and statistics | 15 | 15 | 15 |
| Responsive workspace efficiency | 20 | 14 | 17 |
| Keyboard and failure recovery | 10 | 10 | 10 |
| Visual hierarchy and craft | 10 | 10 | 10 |
| **Total** | **100** | **90** | **97** |

The deductions below account for every missing point. Normal completion, unfinished work, return/reload, keyboard actions, and controlled offline recovery were operated, using isolated fictional data. Viewports were 1440×900, 390×640, 320×568 and 390×420.

## Training Atlas

### What I would use daily

I would use Atlas for active-set logging, checking completed training volume, and investigating recovery on desktop. The entry view has a clear composition: an unfinished workout is the dominant object, with a specific Continue action. Recovery data carries its actual date; missing current recovery is stated while the last available score remains accessible. The interface feels like a working training instrument.

The active workout gives the pending set a conspicuous light surface. Completed sets can collapse, units remain visible, and the exercise names also lead to analysis. These choices make repeated logging recognizable.

### Completed task and evidence

Starting from the fictional upper-body workout with two recorded sets, I recorded **67.5 kg × 7 at RPE 8**, then left the fourth row pending at **66.5 kg × 6**. Save, history reopen and reload preserved both the completed record and the unfinished row. History said **3 recorded / 9 pending**.

The volume was correct: 65×8 + 65×8 + 67.5×7 = **1512.5 kg·reps**, rendered as **1,513**. Planned sets did not enter the completed total. The 28-day summary changed from **29 to 30 sets**, with 10 training days. See [reloaded partial workout](atlas-05-reloaded-partial.png), [history with volume](atlas-07-volume-on.png), and the recorded values in actions.jsonl.

I disconnected the browser while saving a pending-row change. Atlas showed **Offline / saved locally**, returned to synced after reconnection, and retained **68** on reload. Later I changed the unrecorded row to **69.5**, navigated to Today without pressing Save, then used Back and reload. The value remained. See [offline save](atlas-16-offline-save.png) and [unfinished reload](atlas-21-unfinished-reload.png).

Recovery was operated in 28-day and 90-day scopes, then a custom **2026-11-01–2026-12-02** range. Home and ArrowRight on the chart selected **2026-11-03**, with an accessible date/value. The selected day showed recovery **58/100**, HRV **58 ms**, resting HR **57.3 bpm** and sleep **7h20m**. Its related sleep link opened the correct night. Browser Back retained the custom range and selected date. The phone route also retained the next selected date, Nov 4. See [custom historical selection](atlas-10-custom-historical-keyboard.png), [sleep source](atlas-11-related-sleep.png), and [return](atlas-12-return-recovery.png).

### Deductions

**AT-01 — 4 points: Save carries the workout's scroll position into history.**  
Steps: scroll to the workout bottom, press Save, inspect the resulting history view. The result is already partway down the list, around older October/November entries. The just-saved December record is offscreen. This repeated on desktop and phone; it is visible immediately after the success toast. A user has to scroll back to recognize the saved result.

Evidence: [desktop save landing](atlas-03-save-partial.png), [phone save landing](atlas-16-offline-save.png). The useful destination is the saved entry, while a deliberate Back to a previously browsed history position should retain its place.

**AT-02 — 4 points: Applied custom-date fields occupy the phone analysis surface.**  
Steps: choose Custom, set Nov 1–Dec 2, Apply, select Nov 3, inspect at 320×568. The date fields remain expanded and the chart is below the initial viewport. Pressing the already-active Custom control resets the historical selection to the period end and keeps the fields open. The control therefore does not provide a compact way back to the analysis. At 390×640 the form also consumes most of the first frame.

Evidence: [320 px recovery](atlas-13-recovery-320x568.png), [chart after scrolling](atlas-18-phone-custom-chart.png), [Custom pressed again](atlas-19-custom-toggled.png). Keep the applied range visible in the existing date header; expose its editor on demand and preserve the selected observation until a new range is applied.

**AT-03 — 2 points: The saved-workout summary precedes the row the user returned to edit.**  
Steps: reopen the saved partial workout at 390×420. A large summary card occupies the frame before editable sets, and no usable row appears until scrolling. At normal phone height the summary still delays the pending row; a previously expanded completed-set group adds further scrolling.

Evidence: [short workout](atlas-15-workout-390x420.png), [phone top](atlas-17-phone-workout-top.png). The summary is useful information, but its initial prominence is disproportionate in this repeated edit state.

### Daily preference and world-class judgment

Preferred: active workouts, honest completed-set totals, desktop recovery exploration. Avoided: repeatedly editing saved sessions or changing custom recovery ranges on a short phone. The operated scope earns **90/100** and is close to world-class; these frequent viewport costs are the remaining barrier.

## Kanso

### What I would use daily

I would choose Kanso for long-form reading/writing and for connecting source material on a canvas. Its home view makes an actual note worth opening, with readable neighboring records. The editor gives the prose a comfortable measure and stable toolbar. More importantly, the application remembers the working context after related-content visits.

### Completed long-note task

I opened the 45-section fictional note, searched its chapter panel for **35**, focused the chapter result and pressed Enter. The target heading appeared near the top of the reading area. I edited the passage, visited its **Reading List** breadcrumb, and returned using app Back. The heading remained at **y=110.65625** on desktop. Reload retained both that position and the text. A separate browser Back trip returned to the same passage.

Evidence: [chapter search](kanso-03-chapters.png), [deep passage](kanso-04-deep35.png), [edit](kanso-05-deep-edit.png), [database](kanso-06-reading-list.png), [app Back](kanso-07-app-back.png), [reload](kanso-08-reload-deep.png). At 390 and 320 px the same passage remained in the reading viewport with no horizontal page overflow.

### Completed canvas task

I created a new canvas, titled it **雙測站比較 · cold11**, and used the searchable Insert Note picker with Enter to insert two sources. I moved one card and drew a real arrow using the documented **A** shortcut and a pointer drag. Fit displayed the relationship as a coherent whole.

Evidence: [picker](kanso-12-insert-picker.png), [two cards](kanso-13-two-cards.png), [connected and fitted](kanso-15-arrow-fit.png).

Read Card brought the selected excerpt to readable scale. I then deliberately selected **90% zoom** and panned the canvas before opening the original source. The source was edited while disconnected: Kanso displayed **Offline / pending sync**, then **Saved** after reconnection. Returning to the canvas preserved the deliberate view and refreshed the source-card text. Reload preserved the view again.

Evidence: [before source, 90%](kanso-18-before-source-90pan.png), [offline source edit](kanso-20-offline-source-edit.png), [reconnected](kanso-21-reconnected.png), [source return](kanso-22-source-return.png), [canvas reload](kanso-23-canvas-reload.png).

At 390×640, Fit kept both cards and the arrow visible; Read Card made one source legible. After another deliberate pan, source navigation, browser Back and reload preserved the view. At 390×420 I edited the source and returned with the app's contextual **Back to 雙測站比較 · cold11** button. The view remained anchored to the card. That contextual return is especially good on a small screen.

Evidence: [phone Fit](kanso-25-phone-fit.png), [phone Read](kanso-26-phone-read-card.png), [phone deliberate view](kanso-27-phone-deliberate-before-source.png), [phone return](kanso-29-phone-source-return.png), [phone reload](kanso-30-phone-canvas-reload.png), [short source edit](kanso-35-short-source-edit.png), [short app return](kanso-36-short-app-return.png).

### Deduction

**KA-01 — 3 points: Read Card on a short phone leaves part of the card below the usable canvas.**  
At 390×420, the app header, canvas title/tools and bottom navigation leave approximately **200 px** for the map. Read Card keeps readable text, but part of the roughly **246 px** card is covered by the persistent navigation. A pan or source jump completes the reading. Fit is useful for the relationship, while Read Card should reclaim more space for the selected object.

Evidence: [short Fit](kanso-32-canvas-short-fit.png), [short Read Card](kanso-33-short-read.png), [short deliberate view](kanso-34-short-before-source.png). The source editor itself remains practical at that height.

### Daily preference and world-class judgment

Preferred: long-note work, keyboard chapter search, related note/database visits, and source-card synthesis on desktop or a normal phone. Avoided: dense map reading or composition on a short phone. The tested workflows earn **97/100** and reach a world-class standard through their reliable context retention and successful completion.

## Provenance

| Product | Operated artifact | Associated working tree |
|---|---|---|
| Atlas | 127.0.0.1:3015, normal local-server; assets/index-BjgXFSHC.js; apps/web/dist/index.html modified 2026-12-04 23:04:10 UTC | /home/nvidia/ping/training-atlas, master, 91 tracked dirty paths at inspection |
| Kanso | Isolated fixture on 4396, HTML sandbox on 4397; /tmp/kanso-v08/dist-iteration12; assets/index-CqPuxEM4.js; index modified 2026-12-04 23:26:45 UTC | /home/nvidia/ping/kanso, master, 65 tracked dirty paths at inspection |

Atlas's fictional fixture was generated by the supplied iteration-14 fixture command. Kanso used the supplied iteration-12 fixture with a new data directory; it began with 14 notes and an empty existing canvas. This review created a separate fifteenth note/canvas. Credentials and private storage state are excluded from these artifacts.

The current Productive UI skill was read only after the verdict was frozen and is preserved at input-skill/SKILL.md. Its instructions to preserve deliberate views and give active content priority on short phones are consistent with the observed successes and remaining deductions. Scores were not recalculated after that reading. No product source or runtime was changed during the review.

## Probe accounting

The following are harness/selector probes, not product defects: the first non-TTY worker ended cleanly at stdin EOF; a checkbox assertion ran before its checked state settled; an incorrect paragraph sibling selector timed out; a styled radio's icon intercepted a direct input click, after which the A shortcut worked; a desktop-only zoom control and hidden mobile text selector were queried on phone, then replaced by the visible accessible controls. Overlong artifact writes were rejected by the tool's input limit before execution, and a blank recovery line produced a JSON parsing error. The actual first-verdict save was confirmed at the timestamp above.

All successful task actions and observations are in actions.jsonl. criterion-ledger.json contains the exact criterion totals, deducted points, evidence files, preference and world-class judgment. Screenshot filenames are the observed states, including the failure/unfinished paths.
