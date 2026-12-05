# Daily cold 19 — frozen product-first verdict

Freeze time: **2026-12-05T09:57:06.568720+00:00**. This file was written before application source, prior reviews, repair notes, historical scores, other reviewers' conclusions, or the Productive UI skill were read.

## Decisions

| Product | Score | Would adopt for the tested daily work? | World-class outcome for a person with no design background? |
|---|---:|---|---|
| Training Atlas 19 | **83 / 100** | **No** | **No** |
| Kanso 18 | **98 / 100** | **Yes** | **Yes** |

The product decisions come from the actual journeys below. The preregistered weights are in [preregistered-rubric.md](preregistered-rubric.md); every deduction is recorded in [criterion-ledger.md](criterion-ledger.md). The skill replacement decision belongs to the separate second phase.

## Training Atlas

The initial dashboard has a strong, deliberate hierarchy. Its pale green active workout is an obvious starting point against the dark olive surface. Recovery, sleep, HRV, and resting heart rate are visually quieter, with readable values and restrained accents. The next action was clear on first opening, and the ordinary set editor has useful field names, weights, repetitions, RPE, and a visible keyboard focus ring.

The decision changed during real recording and recovery. **A newly added, filled set becomes recorded when Save is pressed, even though its Record control was never activated.** That conflicts with the explicit pending-versus-recorded distinction shown immediately before saving.

### Observed state transitions

| Step | Actual action | Visible result |
|---|---|---|
| Initial setup | Enter the neutral session name and full note; enter the supplied values; press Record on the prescribed rows; Save | **5 recorded / 7 pending** |
| Reload and reopen | Reload the saved history and open the session | **5 / 12**, with four bench sets and one rowing set recorded |
| Offline work | Go offline; enter rowing set 2 as **47.5 kg, 9 reps, RPE 8**; press Record; Save; reload while offline | **6 recorded / 6 pending**, with an explicit local/offline state |
| Reconnect | Go online; reload; open in an additional fresh browser context using the same fictional account | **47.5 / 9 / 8** is read back from the server; **6 / 12** remains |
| Edit an existing planned row | At 320 px with exact 2× text, change rowing set 3 to **42.5 kg, 11 reps, RPE 10**; Save without Record | It remains pending; **6 recorded / 6 pending** |
| Recovery trial | Intentionally Record that row; try Ctrl+Z; inspect its edit controls | **7 / 12** remains. The result selector exposes completed, failed, and partial; it offers no planned state in the inspected controls |
| Attempted reconstruction | Delete that recorded row through its confirmation; add a row; re-enter **42.5 / 11 / 10**; move it into the prior position; Save | The row is recorded again. **7 recorded / 5 pending**. This recovery attempt failed |
| Independent probe, without reordering | Add rowing set 5; fill **2.5 kg, 3 reps, RPE 5**; do not press Record | Before Save, rowing shows **3 / 5 recorded**, and the overall session has **7 recorded / 6 pending** |
| Save and reopen the probe | Press Save; reopen | Rowing becomes **4 / 5 recorded**; the overall session is **8 recorded / 5 pending**. The row 5 Record button is gone |

The last probe isolates the behavior from the reorder step. There is no injected status update, mocked response, or API write in this journey. The final fictional fixture remains at **8 recorded / 5 pending**, preserving the observed failure rather than presenting the attempted recovery as a success.

Evidence: [initial save](../../../../evidence/v08/daily-cold-19/atlas-five-recorded-save.jpg), [offline save](../../../../evidence/v08/daily-cold-19/atlas-offline-save.jpg), [new context server read](../../../../evidence/v08/daily-cold-19/atlas-new-context-server-six.jpg), [recovery menu](../../../../evidence/v08/daily-cold-19/atlas-record-recovery-menu.jpg), [filled probe before Save](../../../../evidence/v08/daily-cold-19/atlas-probe-new-filled-unrecorded.jpg), [probe after Save](../../../../evidence/v08/daily-cold-19/atlas-probe-save-without-record.jpg), and [probe reopened](../../../../evidence/v08/daily-cold-19/atlas-probe-reopen.jpg). Exact DOM snapshots accompany each JPEG. Operation commands and failures are retained in events.jsonl.

### Long content and small screens

The authored bilingual title and long session note are preserved. Their default placement pushes the next pending action a long way down the page. With completed groups collapsed, the first pending Record button begins at:

| Viewport | First pending Record button top |
|---|---:|
| 1440 × 900 | 852.98 px |
| 390 × 640 | 1238.05 px |
| 320 × 568 | 1513.69 px |

The full title and note occupy the area before the work. At 390 × 420, the initial view consists almost entirely of the title and session controls. A workout logger should let the next set compete successfully for that space. This costs four points under information density and next action.

At **320 × 568 with exact 2× text**, the history page has a **481 px document width**. The New training record button extends from x=226.86 to x=480.88; the exercise library button reaches x=395.95. The heading wraps into a narrow vertical stack while primary controls extend beyond the viewport. This is an independently reloaded history page with all **388 sampled elements** successfully doubled, including HTML root 16→32 px. It is not the intermediate route-change styling artifact.

Evidence: [390 next action](../../../../evidence/v08/daily-cold-19/atlas-next-action-390.jpg), [320 next action](../../../../evidence/v08/daily-cold-19/atlas-next-action-320.jpg), [short mobile](../../../../evidence/v08/daily-cold-19/atlas-long-session-390x420.jpg), [valid 2× history result](../../../../evidence/v08/daily-cold-19/atlas-history-text2-css-320.jpg), and its before/after text samples.

### Why adoption is No

The strongest part is the reliable offline flow: actual Record, local Save, offline reload, reconnection, and a fresh-context server read all agree. The blocker is the meaning of Save for newly added rows. A training record should preserve whether an action was performed. The independent probe promotes a pending row into the completed total without the explicit Record action shown by the interface. That must be fixed before I would use this for daily records.

## Kanso

Kanso combines a restrained green-and-white workspace, an editorial first screen, and readable document typography. The initial New note and search entry points are clear. Desktop editing offers useful working width; the mobile editor gives most of the screen to the text and keeps common formatting controls together.

### Completed journeys

1. Created an independent note through New note, entered the supplied full long prose with its repeated first paragraph, and added an original bilingual title and two new authored paragraphs. Reload preserved the title and complete text.
2. Created an independent whiteboard through Whiteboards → New whiteboard. Imported the supplied actual scene through the native canvas drop handler and used the supplied private starting camera.
3. Used the visible native toolbar to create original text and a rectangle. Undo removed the rectangle; Redo restored it. Autosave and reload retained the authored objects.
4. Manually changed zoom from 100% to 80% and panned the canvas. Reload retained the changed camera.
5. Downloaded the actual .excalidraw export. It contains **four elements**, including the original handover text and **“Review 19 / 青禾”** with the authored second line.
6. Opened a completely new browser context, created another whiteboard, imported the downloaded bytes through the native drop handler, and reloaded. The actual authored scene reappeared.
7. At 320 px, used the visible native drawing controls to create another rectangle and Undo it successfully.
8. Added the original sentence **“Offline field addendum 19：22:52 風速降至每秒三公尺，第三組暗場仍待拍攝。”** while offline. The interface displayed offline/pending state; offline reload and subsequent online reload retained it.
9. Used Ctrl+K, tested an empty search, searched for the imported board, and opened the result with Enter.
10. Downloaded the actual note JSON through the product's export menu. The export preserves the authored offline sentence and long content.

Evidence: [authored note](../../../../evidence/v08/daily-cold-19/kanso-long-note-top-1440.jpg), [native drawing and Redo](../../../../evidence/v08/daily-cold-19/kanso-native-redo-saved.jpg), [retained camera](../../../../evidence/v08/daily-cold-19/kanso-native-reopen-camera.jpg), [actual import reopened](../../../../evidence/v08/daily-cold-19/kanso-actual-import-reopen.jpg), [mobile native drawing](../../../../evidence/v08/daily-cold-19/kanso-mobile320-native-created.jpg), [mobile Undo](../../../../evidence/v08/daily-cold-19/kanso-mobile320-native-undo.jpg), [offline reload](../../../../evidence/v08/daily-cold-19/kanso-offline-reload.jpg), [keyboard search](../../../../evidence/v08/daily-cold-19/kanso-keyboard-search-open-board.jpg), [actual board export](../../../../evidence/v08/daily-cold-19/board-authored-export.excalidraw), and [actual note export](../../../../evidence/v08/daily-cold-19/authored-note-export.json).

### The two-point deduction

In the mobile multi-tab note state, the visible header identifies the tab count instead of the current document. In the final observed state it says **3**, with the accessible label “已開啟的筆記，3 篇”; the header otherwise offers Back and Saved. Once the reader has scrolled into the long note, the current title is absent from the visible header. I would retain a compact current-document identity while editing across notes.

Evidence: [mobile multi-tab identity](../../../../evidence/v08/daily-cold-19/kanso-mobile-two-tabs-identity.jpg) and its JSON snapshot. The filename was assigned when two tabs were expected; the actual recorded state has three open notes. The evidence and judgment use the observed state.

### Responsive and enlarged text

1440 × 900, 1024 × 768, 390 × 640, 320 × 568, and 390 × 420 were exercised. Note and board pages retained their viewport width. Authoritative 2× tests doubled every sampled computed font size and numeric line height before capture: **271 elements** for the mobile note, **283** for the mobile board, and **416** for the 320 px drawing state; HTML root was 16→32 px in each. The native canvas scene was manipulated through its own zoom controls separately.

The enlarged note remains readable and scrollable. The 320 px native drawing toolbar uses horizontal tool space, with the canvas and Undo controls still available. There was no observed loss of authored content, failed save, or failed actual export/import after correcting operator selectors and coordinates. Those operator failures remain in the raw log.

Kanso earns the world-class product outcome judgment for the tested note and whiteboard work: coherent visual craft, low effort for the main actions, real offline continuity, recoverable native editing, and successful portable authored content.
