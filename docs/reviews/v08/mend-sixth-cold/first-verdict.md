# Independent first verdict — frozen before rubric and identity

Frozen: 2026-12-04. Candidates are anonymous A and B. No rubric, implementation source, identity, prior review, or target score was read before this judgment.

## Decision

**B is the better everyday choice for running this repair café on a phone.** The margin comes from a more efficient return to the rota and better prioritisation of volunteer assignment in a short editor. A has the faster suggested-rescheduling path. Both completed the requested work with retained data and real exports.

I would call B a polished, practical small product and A a polished alternative with more interruption. **Neither earns an unqualified world-class judgment from this live-event mobile experience; B is closer.** Their common strengths are strong visual coherence, a readable time-first rota, clear people names, explicit overlap duration, working save/Undo, and portable output. The remaining task costs are small but recur: hidden mobile handover notes need disclosure then editing, the small contextual text needs careful reading, and the conflicting edit panel makes the operator choose between immediately seeing all people and immediately seeing the proposed time.

## What was actually operated

Each candidate began in a separate fresh browser context with its own entered-work.json, remapped only from port 38989 to the provided server port 5840. Rendered home views were inspected at 1440×900, 390×640, 320×568, and 390×480. The editor, invalid input, note editing and keyboard save were operated at 390×480.

Equivalent work in both candidates:

1. Open Bikes back on the road, remove Tom, select Elliot, save, and return to the rota. The resulting row shows Elliot.
2. Open Toasters & kettles, apply the offered move from 09:30–10:45 to 11:30–12:45, and save. Both keep the 75-minute duration and remove Priya's overlap.
3. Open the Elliot overlap from Chairs, stools & small fixes. Keep Elliot on Chairs, save assignment, and complete the return path. Lamps retains Priya; the overlap count falls to zero.
4. Preserve the entered oak-stool collection note, add “Owner will collect after lunch.”, save, reload, inspect the exact value, Undo and inspect the original exact value. Both passed.
5. Submit an empty start time and then start 12:45/end 12:30. Both block the invalid save, retain the editor and allow correction back to 11:00. Both return after a valid save.
6. Focus the handover textarea at 390×480, Tab to Cancel then Save note, and save with Enter. Both keep visible 44px-high footer buttons and a visible focus ring.
7. Download actual CSV and standalone HTML for each candidate. Each CSV has a header and six complete session rows, including the edited assignment, moved time and entered handover note. Each HTML opens through file:// in a new browser page and renders the current six-session schedule.

## Differences that change task cost

| Observed task | A | B | Practical implication |
|---|---|---|---|
| Change one person's assignment | Edit → uncheck → check → Save | Same | Four deliberate actions, excluding scrolling, for both. |
| Suggested reschedule | Edit → Move to 11:30–12:45 → Save | Edit → Find another time → Move → Save | A saves one action and exposes the recommendation immediately. |
| Resolve overlap and return | Conflict → Save assignment → Done | Conflict → Save assignment | B saves one action and returns directly to the working list. |
| Short-height conflicting editor | Recommendation precedes volunteers; at 390×480 only the first volunteer row is fully visible | All four volunteer options are visible; alternative-time control is below | B better serves quick reassignment; A better serves immediate rescheduling. |
| Successful save in the rota | Generic saved status | Saved tick on the changed row and task-specific status | B makes the local consequence easier to spot. |
| Invalid end/start order | Error in footer, away from the fields | Error immediately below the time fields | B reduces the distance between problem and correction. |
| Notes and exports | Work and preserve entered details | Work and preserve entered details | No functional preference from these flows. |

The overview itself is essentially the same in both candidates. At desktop size the aligned columns, serif session titles, restrained green/cream palette and quiet separators look deliberate. At phone widths the rows become compact cards, notes move behind an inline disclosure, the main controls stay usable, and no sideways overflow was visible in the inspected screenshots. The 390×640 first screen shows roughly two full sessions and the beginning of a third; the operator scrolls to reach the afternoon sessions.

A's overlap confirmation is not a broken save. It correctly saved the assignment and presented an “Overlap resolved” result with Undo and Done. It adds a return action after an ordinary correction. B places its confirmation on the rota, which better matches the live-event rhythm. A's immediate rescheduling recommendation is genuinely useful and is the clearest counterweight to the preference for B.

## Preserved failed probes

Raw failures and corrections remain under .artifacts/v08/mend-sixth-cold.

- An absolute remote cwd was rejected before browser execution; the project-relative cwd worked.
- The first locator used the exact accessible name “Edit”, while the actual buttons include session names. The contextual accessible names are a product strength; the timeout is a probe error.
- The first attempt at rescheduling followed the overlap badge, which correctly opens an assignment decision. The corrected route used the session's Edit button.
- A was initially probed as though Save assignment automatically returned to the rota. The retained dialog required Done; this is the actual extra return cost.
- Two early notes checks incorrectly toggled already-expanded notes closed after reload. The second retained state explicitly showed aria-expanded=true. The final check used the conditional expanded state and the editor's exact value: both retention and Undo passed in both candidates. Those false checks were preserved, not rewritten as product failures.

## Scope of judgment

This judgment is about the two operated repair-café products and their task costs. No conclusion about a whole generation method or skill was made. Identity and provenance will be considered only after the rubric scores are frozen.
