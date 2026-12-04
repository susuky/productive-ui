# AFTERIMAGE — independent installed-skill case review

**Initial assessment: 92/100. Repaired result: 100/100.** The fresh build delivered a distinctive, complete six-film planning product. Independent review found two concrete defects: inconsistent visible/accessibility action names and short-phone feedback that obscured the dialog action row. Both were repaired and independently retested. The original scores, screenshots and observations remain in this report.

## Brief and review scope

> I’m organizing a one-day design film festival. Build a beautiful website where people can browse six screenings, see details, make their own plan, and notice when screenings overlap. It should remember their plan when they return. Make it work beautifully on a phone. I have no design background; make the design decisions for me.

| Field | Observed value |
|---|---|
| Reviewer | One independent GPT-6 Astra Pro agent, `/root/review_v07_flagship`; no product source authored |
| Preview | `http://127.0.0.1:8817/productive-ui/studies/festival/` |
| Source | `docs/studies/festival/` |
| Revision | HEAD `2f5699fe14671a5b13829391dbcfd5e23fed07fc`, with concurrent uncommitted v0.7 work |
| Builder's ready checkpoint | 2026-12-04 06:10:00 UTC |
| First independent entry | 06:10:35 UTC |
| First failed-storage observation | 06:16:10 UTC |
| Independent repair retest | 06:24:02 UTC; scroll and reload follow-up at 06:25:55 UTC |
| Runtime | Playwright 1.65.2; actual Google Chrome 152.0.7977.82 |
| Devices | 1440×900, 390×844, 320×568; 720×450 CSS pixels at scale 2 for enlarged-layout inspection |
| Rubric | [The existing ten-criterion rubric](../../design-quality-rubric.md), unchanged; sum × 2 |

I received the ordinary-language brief, ready preview and setup information. I opened normal desktop and phone entries before reading the implementation explanation or experiment records, then used the visible controls to complete the task. Fresh contexts kept the entry observations separate from saved-plan and failure tests. The builder's composition comparison and verification reports were read after that exploration.

The score covers this six-film planning brief and the stated states/devices. The original first-complete candidate, builder's own refinements, self-verified checkpoint, independent review and later repairs have separate records in the [experiment](../../studies/festival/experiment.md).

## Ten criterion scores

| Criterion | Initial | Repaired | Concrete observation |
|---|---:|---:|---|
| First impression | 5 | 5 | At 1440×900 the oversized AFTERIMAGE wordmark and three subject-specific posters immediately establish a design-film programme. At 390px and 320px the first film, time, View film and Add action remain in the first frame. The warm paper, black type and red mark are a clear identity. [first-desktop-entry.jpg](evidence/festival/first-desktop-entry.jpg), [first-narrow-entry.jpg](evidence/festival/first-narrow-entry.jpg) |
| Composition | 5 | 5 | The programme wall supports comparison; room filtering sits beside the section title. My day changes to a chronological list and puts the two actual overlap decisions before the schedule. The short-phone empty state exposes Explore the films above decoration. [first-desktop-six-plan.jpg](evidence/festival/first-desktop-six-plan.jpg), [first-narrow-empty-plan.jpg](evidence/festival/first-narrow-empty-plan.jpg) |
| Typography | 5 | 5 | The large grotesque wordmark, italic editorial line, readable film titles, 12px-or-larger working metadata and clear body prose have distinct roles. The long film title and descriptions wrap at 320px; enlarged-layout and scrolled detail captures retain readable content. [first-narrow-detail.jpg](evidence/festival/first-narrow-detail.jpg), [retest-narrow-scrolled-detail.jpg](evidence/festival/retest-narrow-scrolled-detail.jpg) |
| Assets and character | 5 | 5 | All six posters were inspected: the chair, letterform, city blocks, colour rings, soft machine and film frame each express their film's subject while sharing geometry and a print-like palette. The assets reward their scale in both the grid and detail view. [first-desktop-entry.jpg](evidence/festival/first-desktop-entry.jpg), [programme-later-three-posters.jpg](evidence/festival/programme-later-three-posters.jpg) |
| Finish across states | 3 | 5 | Initial F02: at 320×568, success and failure toasts covered the dialog action row, hiding the saved state and primary toggle. Correction: place feedback in normal footer flow above a separate action row. Final retest shows readable error, success, remove/Undo and conflict states with independently reachable actions. [first-narrow-storage-failure.jpg](evidence/festival/first-narrow-storage-failure.jpg), [retest-narrow-failed-save.jpg](evidence/festival/retest-narrow-failed-save.jpg), [retest-narrow-retry-success.jpg](evidence/festival/retest-narrow-retry-success.jpg) |
| Discovery and completion | 5 | 5 | Every one of the six film details opened through visible controls and could be added. My day exposed exact conflict periods and Keep choices. Both conflicts resolved to a four-film, 310-minute plan; Programme and the empty-state action provide clear return routes. [first-six-details-and-plan.json](evidence/festival/first-six-details-and-plan.json), [first-resolve-persist-empty.json](evidence/festival/first-resolve-persist-empty.json) |
| Continuity and control | 5 | 5 | The four-film plan survives reload and a new-page visit. Keeping either alternative removes the correct conflict; removal and Undo restore the correct selection. Keyboard focus returns to the relevant film and follows the retained/restored record after Keep/Undo. [first-resolve-persist-empty.json](evidence/festival/first-resolve-persist-empty.json), [first-failure-retry-undo.json](evidence/festival/first-failure-retry-undo.json), [keyboard-route.json](evidence/festival/keyboard-route.json) |
| Responsive and accessible interaction | 3 | 5 | Initial F01: visible View film wording was absent from its accessible name; related save labels also needed alignment. Initial F02: the short-phone primary action center hit the overlay. The repairs preserve visible wording in accessible names and separate feedback/actions. Keyboard Tab/Shift+Tab containment, Enter, Escape, useful return focus, 320/390/1440 layouts and 720×450 enlargement layout were exercised. [first-detail-observations.json](evidence/festival/first-detail-observations.json), [keyboard-route.json](evidence/festival/keyboard-route.json), [retest-feedback-controls.json](evidence/festival/retest-feedback-controls.json), [filter-and-enlargement.json](evidence/festival/filter-and-enlargement.json) |
| Frontend behavior | 5 | 5 | All six films total 425 minutes; overlaps are exactly 11:40–12:10 (30 minutes) and 14:00–14:25 (25 minutes). The resolved test plan totals 310 minutes. A denied first save stays at zero; a denied Keep preserves both saved films. Visible retries, Undo and reload produce the correct durable result. [first-six-details-and-plan.json](evidence/festival/first-six-details-and-plan.json), [first-failure-retry-undo.json](evidence/festival/first-failure-retry-undo.json), [retest-scroll-and-persistence.json](evidence/festival/retest-scroll-and-persistence.json) |
| Fit to the brief | 5 | 5 | The ordinary-language request produced a distinctive complete festival: six screening details, an editable personal day, explicit conflicts, resolution and remembered choices. The agent chose the name, visual direction and original fictional programme; the user supplied no routine design decisions. [first-entry-observations.json](evidence/festival/first-entry-observations.json), [first-six-details-and-plan.json](evidence/festival/first-six-details-and-plan.json), [first-resolve-persist-empty.json](evidence/festival/first-resolve-persist-empty.json) |

**Total: 46/50 → 50/50, or 92/100 → 100/100.** Every original score below five is tied to F01/F02 below. Full-credit observations refer to the actual frames or completed actions, rather than an absence of automated errors.

## What the actual product does

The first view has a clear editorial idea: a large wordmark over a wall of film posters. The chair, letterform, city, colour rings, soft machine and film frame each have a subject-specific reason to exist. On desktop, three complete film cards and their actions are visible in the first frame. At 320px, the first film's artwork, time, title and actions fit without horizontal overflow. The saved-day view deliberately changes to a compact chronological list, giving the browsing and planning tasks different compositions.

The six details contain distinct descriptions and correct durations. I saved every film and opened My day. The interface reported **six screenings and 425 minutes**, with these two decisions:

| Pair | Actual overlapping interval | Duration |
|---|---|---:|
| The Shape of Everyday / Letters in Motion | 11:40–12:10 | 30 minutes |
| A City, Unfinished / Ways of Seeing Colour | 14:00–14:25 | 25 minutes |

Keeping The Shape of Everyday and A City, Unfinished produced the expected four-film day with Soft Machines and The Last Frame: **310 minutes and no overlaps**. Reload and a new-page visit retained the same plan. On the phone I kept the opposite first-pair choice, Letters in Motion, and reloaded the one-film, 55-minute result. These are actual state changes, recorded in [first-six-details-and-plan.json](evidence/festival/first-six-details-and-plan.json) and [first-resolve-persist-empty.json](evidence/festival/first-resolve-persist-empty.json).

Room filtering returned two Studio films and four Hall 1 films; All rooms restored all six. Already-planned conflicts were also visible on programme cards. Removing the last film produced a clear empty-state route back to the programme. See [filter-and-enlargement.json](evidence/festival/filter-and-enlargement.json), [programme-later-three-posters.jpg](evidence/festival/programme-later-three-posters.jpg) and [first-narrow-empty-plan.jpg](evidence/festival/first-narrow-empty-plan.jpg).

Keyboard exploration started from the page's first Tab stop. It reached the named film control, entered the dialog, verified reverse/forward endpoint wrapping, saved, closed with Escape, reached the second film, saved it, switched to My day, kept a film and activated Undo. The return focus stayed with the relevant film object; Keep focused the retained film and Undo focused the restored one. The exact route is in [keyboard-route.json](evidence/festival/keyboard-route.json).

## Preserved finding F01 — visible and accessible wording

**Initial state.** The card showed “View film” but exposed “View details for [title]” as its accessible name. The visible and spoken labels for the same action did not agree. Related save-state labels needed the same alignment. The original names are retained in [first-detail-observations.json](evidence/festival/first-detail-observations.json).

**Requested correction.** Keep the visible action phrase in the accessible name and add the film title as context. This gives the same control consistent wording for visual, keyboard and assistive-technology use.

**Observed repair.** The builder changed the names to “View film: [title]”, “Add to my day: [title]” and “In my day: [title]. Remove from my day”, and retained the visible brand wording. The independent keyboard route reached those exact controls and completed save, conflict resolution and Undo. This repair changed naming while retaining the visual layout.

## Preserved finding F02 — feedback covers the short-phone action row

**Initial state.** At 320×568, the success toast covered the saved-state text and In my day toggle. On an actual denied write, the feedback similarly covered Add to my day. The primary button's center hit the Try again control in the floating notice. Retry itself worked, and the saved count truthfully remained zero; the footer's primary selection state/action was obscured. See [first-narrow-conflict-detail.jpg](evidence/festival/first-narrow-conflict-detail.jpg), [first-narrow-storage-failure.jpg](evidence/festival/first-narrow-storage-failure.jpg) and [first-storage-failure.json](evidence/festival/first-storage-failure.json).

**Requested correction.** Put feedback in normal dialog/footer flow above a separate action row, keeping the status, Retry/Undo, dismiss and primary toggle independently reachable. Preserve the reading area and the same film identity.

**Independent repair retest.** In a fresh 320×568 context I denied storage, opened the first film and pressed Add. The error appeared above the action row. After restoring writes, Try again saved the film. While success feedback remained visible, I immediately toggled In my day to remove it, then used Undo to restore it. I opened the second film and added the overlapping screening. Every visible footer-control center hit its own control, and primary focus stayed on the intended save/toggle control.

The 48px primary control remained at y496–544; the feedback controls occupied the separate area above it. Resizing to 390×844 kept the actions reachable. I scrolled the narrow detail to read the remaining description, metadata and overlap notice, closed it, opened My day and reloaded; both saved films and the 30-minute conflict remained. See [retest-feedback-controls.json](evidence/festival/retest-feedback-controls.json), [retest-narrow-failed-save.jpg](evidence/festival/retest-narrow-failed-save.jpg), [retest-narrow-retry-success.jpg](evidence/festival/retest-narrow-retry-success.jpg), [retest-narrow-conflict-success.jpg](evidence/festival/retest-narrow-conflict-success.jpg), [retest-narrow-scrolled-detail.jpg](evidence/festival/retest-narrow-scrolled-detail.jpg) and [retest-scroll-and-persistence.json](evidence/festival/retest-scroll-and-persistence.json).

## Failure behavior and continuity

The failure test changed the browser's storage write method to throw, then used the normal app controls. A denied first Add kept the saved count at zero and offered Try again. After writes recovered, retry saved the film and reload retained it. I then saved both overlapping films, denied writes again and chose Keep Letters in Motion. Both original films remained in the saved plan, and the error offered retry. Restoring writes and retrying produced the correct 55-minute plan. Undo restored both films and their conflict, and reload retained that restored result. See [first-failure-retry-undo.json](evidence/festival/first-failure-retry-undo.json).

The core completion gates were observed: required six-film content, correct planning result, durable return state, an operated keyboard route, narrow controls and truthful failure feedback. The initial feedback-placement defect remained a visible finish/access weakness until its separate retest passed.

## Original build and external interventions

The [experiment record](../../studies/festival/experiment.md) gives the exact prompt, runtime and chronology. The builder started at 05:54:13 UTC, captured its first complete candidate at 06:03:16.071 and supplied the self-verified checkpoint at 06:10:00. That is approximately **9 minutes 3 seconds to the first complete candidate** and **15 minutes 47 seconds to the self-verified checkpoint**. The earlier candidate had its own recorded self-corrections; this independent first score applies to the self-verified product received at 06:10.

The two actual composition studies were reviewed after my own interface exploration. The featured-film alternative gave the chair a larger stage but put the useful action lower; the refined programme wall retained three comparable films and brought actions into the first view. The author's [actual-render comparison](../../studies/festival/evidence/composition-thumbnails.jpg) and geometry records support that choice.

| External intervention | Phase | Scope |
|---|---|---|
| Coordinator requested portable verifier configuration | After the complete/self-verified app | Runtime selection and verification against the actual installed skill |
| Independent reviewer requested visible/accessibility wording alignment | After cold entry/detail inspection | F01 naming correction and regression assertions |
| Independent reviewer requested non-overlapping dialog feedback | After real 320px success/failure inspection | F02 layout correction and its exact repeated-action retest |

The user supplied the ordinary-language product goal. The agent supplied the visual direction, original fictional programme and artworks. The builder's original own refinements and the later independent repair requests are separately recorded. The [22-file installed-source snapshot](../../studies/festival/evidence/installed-skill-source/manifest.json) preserves the actual instructions used for the fresh run; later release guidance about feedback placement remains identified as a subsequent change.

## Evidence index

- First views: [first-desktop-entry.jpg](evidence/festival/first-desktop-entry.jpg), [first-phone-entry.jpg](evidence/festival/first-phone-entry.jpg), [first-narrow-entry.jpg](evidence/festival/first-narrow-entry.jpg), [first-entry-observations.json](evidence/festival/first-entry-observations.json).
- Details and plan: [first-desktop-detail.jpg](evidence/festival/first-desktop-detail.jpg), [first-phone-detail.jpg](evidence/festival/first-phone-detail.jpg), [first-narrow-detail.jpg](evidence/festival/first-narrow-detail.jpg), [first-desktop-six-plan.jpg](evidence/festival/first-desktop-six-plan.jpg), [first-phone-resolved-plan.jpg](evidence/festival/first-phone-resolved-plan.jpg).
- Operated paths: [first-six-details-and-plan.json](evidence/festival/first-six-details-and-plan.json), [first-phone-plan-conflicts.json](evidence/festival/first-phone-plan-conflicts.json), [first-resolve-persist-empty.json](evidence/festival/first-resolve-persist-empty.json), [keyboard-route.json](evidence/festival/keyboard-route.json), [filter-and-enlargement.json](evidence/festival/filter-and-enlargement.json).
- Initial failure and repair: [first-storage-failure.json](evidence/festival/first-storage-failure.json), [first-failure-retry-undo.json](evidence/festival/first-failure-retry-undo.json), [retest-feedback-controls.json](evidence/festival/retest-feedback-controls.json), [retest-scroll-and-persistence.json](evidence/festival/retest-scroll-and-persistence.json).
- Structured review: [festival-review.json](festival-review.json).

The builder's automated [verification record](../../studies/festival/evidence/verification.json) and [post-review verification](../../studies/festival/evidence/post-review/verification.json) provide supporting engineering evidence. The scores above come from the independent actual-size visual review and operated journeys. The browser review used the existing preview and did not modify product source.
