# Daily products cold review 6 — criterion ledger

Reviewed on 2026-12-04 by an independent fresh agent. Training Atlas **iteration 9: 84/100**. Kanso **iteration 8: 80/100**. I would choose both for the core daily tasks exercised. Neither observed experience is uniformly at a world-class visual and operational bar.

The judgments in [first-verdict.md](first-verdict.md) were frozen after real UI workflows and before the rubric was opened. The rubric actually resides at [docs/design-quality-rubric.md](../../../design-quality-rubric.md). No prior verdict, score, app implementation, version report or test result informed the first judgment. No external visual comparison was conducted in this review, so no visual criterion receives five. The engineering fives below refer to difficult completed interactions and preserved results in the declared scope.

## Scoring

Each criterion is scored from 0 to 5; the sum is multiplied by two.

| Criterion | Atlas 9 | Kanso 8 |
|---|---:|---:|
| First impression | 4 | 4 |
| Composition | 4 | 4 |
| Typography | 4 | 4 |
| Assets and character | 4 | 4 |
| Finish across states | 4 | 4 |
| Discovery and completion | 5 | 4 |
| Continuity and control | 4 | 4 |
| Responsive and accessible interaction | 4 | 3 |
| Frontend behavior | 5 | 5 |
| Fit to the brief | 4 | 4 |
| **Total / 100** | **84** | **80** |

## Training Atlas — itemized evidence

Entry: `http://127.0.0.1:3015/#/overview`. A new synthetic review6 account used the specified 60-day wellness fixture and active 2/12 workout. The preview account was created through the permitted development login. The production Google sign-in flow was outside this review.

### First impression — 4/5

The pale workout card and Continue training action immediately establish the daily job. At 320×568, its height leaves HRV and resting-heart-rate values below the bottom navigation.

**Correction:** Retain the dominant action while tightening the narrow hero enough to reveal the next useful metric row.

**Evidence:** [atlas-desktop-initial.png](atlas-desktop-initial.png), [atlas-320x568-initial.png](atlas-320x568-initial.png).

### Composition — 4/5

The default grid is coherent. My ordinary move-and-widen edit placed sleep across half the page and left a blank slot beneath recovery on desktop.

**Correction:** Use tighter placement or a compact preview of the resulting arrangement when users change card width/order.

**Evidence:** [atlas-layout-controls-390x640.png](atlas-layout-controls-390x640.png), [atlas-layout-saved-desktop.png](atlas-layout-saved-desktop.png).

### Typography — 4/5

Metric values, workout values and sleep stages have deliberate roles. Narrow workout column labels are small and muted relative to the values, increasing the effort of verifying units and RPE before entry.

**Correction:** Increase the narrow table-label salience while preserving the current row density.

**Evidence:** [atlas-workout-open-390x640.png](atlas-workout-open-390x640.png), [atlas-workout-320x568.png](atlas-workout-320x568.png), [atlas-sleep-desktop.png](atlas-sleep-desktop.png).

### Assets and character — 4/5

Olive surfaces, lime actions and lavender sleep data form a recognizable identity. The illustrated bench thumbnail and the generic rowing glyph use visibly different levels of detail in the same workout.

**Correction:** Make exercise imagery consistently illustrative or consistently symbolic.

**Evidence:** [atlas-desktop-initial.png](atlas-desktop-initial.png), [atlas-workout-open-390x640.png](atlas-workout-open-390x640.png), [atlas-constrained-completed-390x360.png](atlas-constrained-completed-390x360.png).

### Finish across states — 4/5

The ordinary narrow, recovery and sleep states remain polished. After the height change and RPE selection, the active set sits against the lower edge and is partly cropped.

**Correction:** Keep the complete active set inside the usable viewport after focus or height changes.

**Evidence:** [atlas-constrained-edit-390x360.png](atlas-constrained-edit-390x360.png), [atlas-constrained-completed-390x360.png](atlas-constrained-completed-390x360.png), [atlas-sleep-390x640.png](atlas-sleep-390x640.png).

### Discovery and completion — 5/5

A single Continue training action exposes the pending set. I edited weight/reps/RPE, completed two sets including one after a viewport change, and used visible overview move/width/hide/save controls successfully.

**Evidence:** [atlas-workout-open-390x640.png](atlas-workout-open-390x640.png), [atlas-recorded-third-390x640.png](atlas-recorded-third-390x640.png), [atlas-constrained-completed-390x360.png](atlas-constrained-completed-390x360.png), [atlas-layout-changed-390x640.png](atlas-layout-changed-390x640.png).

### Continuity and control — 4/5

Set edits and the custom layout survive return/reload. After completing all four bench sets, the narrow overview still summarizes the completed bench exercise rather than the next pending rowing exercise.

**Correction:** Let the compact current-workout summary advance to the next pending exercise.

**Evidence:** [atlas-return-after-third.png](atlas-return-after-third.png), [atlas-layout-changed-390x640.png](atlas-layout-changed-390x640.png), [atlas-layout-saved-desktop.png](atlas-layout-saved-desktop.png).

### Responsive and accessible interaction — 4/5

Accessible labels supported exact field/control selection, and the required sizes completed the workout. Narrow layout-edit control rows crowd out metric content; the constrained editor also crops part of the active row.

**Correction:** Reduce control wrapping in narrow customization and maintain the active row's visible bounds after resize.

**Evidence:** [atlas-320x568-initial.png](atlas-320x568-initial.png), [atlas-layout-controls-390x640.png](atlas-layout-controls-390x640.png), [atlas-constrained-edit-390x360.png](atlas-constrained-edit-390x360.png).

### Frontend behavior — 5/5

The difficult exercised sequence preserved exact input values across focus/resize, completion, return and reload; progress advanced 2/12→3/12→4/12 and the overview/layout/range state rendered its changed result.

**Evidence:** [atlas-recorded-third-390x640.png](atlas-recorded-third-390x640.png), [atlas-return-after-third.png](atlas-return-after-third.png), [atlas-layout-saved-desktop.png](atlas-layout-saved-desktop.png), [atlas-recovery-7days-390x640.png](atlas-recovery-7days-390x640.png).

### Fit to the brief — 4/5

I would use this daily for recording and a morning overview. The requested multi-size customization/editing journey still imposes the concrete space and layout costs above.

**Correction:** Finish the short-height active-work layout and keep ordinary customization visually balanced.

**Evidence:** [atlas-desktop-initial.png](atlas-desktop-initial.png), [atlas-layout-controls-390x640.png](atlas-layout-controls-390x640.png), [atlas-constrained-edit-390x360.png](atlas-constrained-edit-390x360.png).

## Kanso — itemized evidence

Entry: `http://127.0.0.1:4366`, using `/tmp/kanso-v08/dist-iteration8`. The fictional fixture was independent and private: 12 document notes, one canvas and one database. Every Kanso probe ran an ephemeral fixture server and Chrome within one owned bounded process, then stopped that server.

### First impression — 4/5

The editorial featured note and visible search establish a research workspace. At 320×568 the featured note plus wrapped filters leave only about one full list item visible.

**Correction:** Compact the narrow featured-note treatment or its surrounding space so scanning other notes starts sooner.

**Evidence:** [kanso-desktop-initial.png](kanso-desktop-initial.png), [kanso-320x568-initial.png](kanso-320x568-initial.png).

### Composition — 4/5

The reading column has a comfortable width, but an empty Progress property consumes a separate row above tags and the formatting toolbar in the opened desktop note.

**Correction:** Collapse the empty optional property into the existing metadata area.

**Evidence:** [kanso-editor-desktop.png](kanso-editor-desktop.png).

### Typography — 4/5

Long reading and writing text remains readable. The edited tag line cuts off its trailing value, and the second mobile canvas insertion makes card text very small.

**Correction:** Keep the committed tag identifiable and preserve a readable zoom for the newly inserted canvas card.

**Evidence:** [kanso-editor-desktop.png](kanso-editor-desktop.png), [kanso-tags-390x640.png](kanso-tags-390x640.png), [kanso-canvas-second-insert-320x568.png](kanso-canvas-second-insert-320x568.png).

### Assets and character — 4/5

The restrained green identity and editorial home are coherent. Inserted source cards use dense outlined text blocks whose internal rhythm is less refined than the document editor.

**Correction:** Give source-card excerpts clearer heading/body spacing and a stronger typographic hierarchy.

**Evidence:** [kanso-desktop-initial.png](kanso-desktop-initial.png), [kanso-canvas-completed-reloaded-desktop.png](kanso-canvas-completed-reloaded-desktop.png).

### Finish across states — 4/5

Empty search and single-card canvas states are clean. After tag editing and reload, the preserved scroll leaves part of the note title under the fixed top bar.

**Correction:** Restore the relevant field context without obscuring the title behind the fixed header.

**Evidence:** [kanso-search-empty-320x568.png](kanso-search-empty-320x568.png), [kanso-editor-320x568-reloaded.png](kanso-editor-320x568-reloaded.png), [kanso-canvas-returned-320x568.png](kanso-canvas-returned-320x568.png).

### Discovery and completion — 4/5

Search, related scope and insertion are discoverable. The mobile source-note back control lands in All notes, requiring another selection to resume the originating canvas.

**Correction:** Preserve an explicit return to the originating canvas in this source-reading journey.

**Evidence:** [kanso-canvas-source-390x640.png](kanso-canvas-source-390x640.png), [kanso-source-return-destination-390x640.png](kanso-source-return-destination-390x640.png).

### Continuity and control — 4/5

Long text, tags and canvas cards persist. Opening a source replaces the current mobile note context; returning through the visible back control requires reselecting the canvas.

**Correction:** Keep the originating canvas in the return stack or expose its name as the return action.

**Evidence:** [kanso-constrained-writing-390x360.png](kanso-constrained-writing-390x360.png), [kanso-source-return-destination-390x640.png](kanso-source-return-destination-390x640.png), [kanso-canvas-completed-reloaded-desktop.png](kanso-canvas-completed-reloaded-desktop.png).

### Responsive and accessible interaction — 3/5

The editor keeps the caret visible at 390×360 and the related graph reflows vertically. A second insertion at 320×568 auto-frames two side-by-side cards at unreadably small text scale.

**Correction:** Focus the newly inserted card at readable scale, keeping pan/fit-all available for the wider map.

**Evidence:** [kanso-constrained-writing-390x360.png](kanso-constrained-writing-390x360.png), [kanso-related-graph-320x568.png](kanso-related-graph-320x568.png), [kanso-canvas-second-insert-320x568.png](kanso-canvas-second-insert-320x568.png).

### Frontend behavior — 5/5

The exact appended sentence and tag survived reload. Related scopes displayed 2/1, 3/2 and 14/11 note/link counts, and both actual inserted canvas notes survived reload after viewport changes.

**Evidence:** [kanso-editor-320x568-reloaded.png](kanso-editor-320x568-reloaded.png), [kanso-related-two-levels-desktop.png](kanso-related-two-levels-desktop.png), [kanso-global-graph-desktop.png](kanso-global-graph-desktop.png), [kanso-canvas-completed-reloaded-desktop.png](kanso-canvas-completed-reloaded-desktop.png).

### Fit to the brief — 4/5

I would use this daily for research notes. The requested mobile source-and-canvas journey completes, but return travel and loss of readable canvas scale interrupt the research flow.

**Correction:** Make source return preserve context and keep newly inserted content readable on a narrow canvas.

**Evidence:** [kanso-editor-desktop.png](kanso-editor-desktop.png), [kanso-source-return-destination-390x640.png](kanso-source-return-destination-390x640.png), [kanso-canvas-second-insert-320x568.png](kanso-canvas-second-insert-320x568.png).

## Actual workflow and completion scope

| Product | Completed sequence | Observed result |
|---|---|---|
| Atlas | Overview → Continue training → third set 67.5 kg × 8, RPE 8.5 → record → Today → reload | Progress changed 2/12 to 3/12 and remained 3/12 after reload. |
| Atlas | Resume → change to 320×568 → edit fourth set → change to 390×360 → enter 65 kg × 7, RPE 9 → record | Progress reached 4/12; rowing became the next focal exercise. |
| Atlas | Edit overview → move sleep forward → widen sleep to half → hide VO₂max → Done → reload | Order, width and hidden metric persisted. The resulting desktop gap is visible in the saved screenshot. |
| Atlas | Recovery → switch 28 days to 7 days → View this night's sleep | The selected range changed and the correct fixture night's sleep timeline opened. |
| Kanso | Open 45-section note → append at the end → change to 390×360 → finish sentence → add review6 tag → reload | Exact appended sentence and comma-separated tag value were retained; caret was visible at y≈257 in the constrained writing screenshot. |
| Kanso | Explore search for 快取 → separate empty query → clear | Expected one-result and zero-result states appeared; clear recovered the note list. |
| Kanso | Explore related → one layer → two layers → global | 2 notes/1 link, 3 notes/2 links and 14 notes/11 links were shown. |
| Kanso | Open Research map → change to 390×640 → insert Cache note → reload → Open source | A real canvas card persisted and opened the corresponding editable document. |
| Kanso | Canvas → source → visible back → All notes → Research map | The return succeeded with one extra canvas selection. This was replayed in the same browser session. |
| Kanso | Resize to 320×568 → insert Spaced practice → desktop Fit all → reload | Both cards persisted. The narrow post-insert state had tiny text; the final desktop state was readable. |

The constrained 390×360 cases are viewport-height simulations, not physical-device software-keyboard tests. Required 1440×900, 390×640 and 320×568 frames were inspected across the relevant entry and working states.

## Gates and boundaries

- **Correct task results:** the requested recording, writing, navigation, layout changes, graph scopes and canvas source journey completed in isolated fixtures.
- **Durable work:** exact Atlas progress and Kanso text/tag values were checked after reload. The custom Atlas layout and both Kanso canvas cards were observed after reload.
- **Control access:** named controls, keyboard editing, Tab, Escape and text selection were exercised. Full keyboard-only navigation, screen-reader behavior and text enlargement were not assessed.
- **Feedback:** saved/synced feedback was observed alongside durable results. Empty-search recovery was exercised. Network-failure injection was not performed.
- **Build scope:** existing built products were reviewed. No product or skill code was edited, no application test suite/build was run, and nothing was committed or pushed.
- **Failure record:** [failed-probes.md](failed-probes.md) preserves setup and probe failures, their observed causes, and the completed follow-up. No stale-selector or fixture-preflight failure is counted as a broken product action.

## Daily-use and quality judgments

**Atlas:** Yes for daily strength-training recording and a morning health overview. The dominant workout object, straightforward set entry, persisted record and sleep timeline are compelling. The remaining work is the constrained-height active row, the narrow layout-edit controls and the composition produced by ordinary customization.

**Kanso:** Yes for daily research notes, long-form writing, retrieval and nearby-note exploration. The multi-card phone canvas is the weakest observed task state: the second insertion changes useful reading into a zoom/pan task, and source return requires reselecting the canvas. Those costs keep the complete research journey below the requested world-class bar.

These are judgments of the specified revisions and observed scope. Later implementation work requires a separate review record; the frozen first verdict is retained unchanged.
