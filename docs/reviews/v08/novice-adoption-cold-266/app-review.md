# Independent novice product review — 日和 寵物美容

**Frozen decision: 95/100; ready for daily use; world-class threshold not met.**

The decision was sealed at **2026-12-08T07:55:39.797Z**, before reading Productive UI, the operator's assessments, or alternative Skills. The rubric was fixed at 07:37:11 UTC, before opening the application. First-glance observations were separately sealed at 07:41:06 UTC before importing work. Those documents remain unchanged.

The product handles the ordinary studio routine unusually well: complete pet and customer instructions remain associated with the right visit, corrections become visible, repeat bookings retain useful context, unfinished intake survives leaving the form, and full native transfer preserves original photography. Its remaining weaknesses concern the first screen's use of phone height and the prominence of actual handoff information after completion.

## Score and decisions

| Category | Score | Basis |
|---|---:|---|
| Visual craft | 18/20 | Coherent warm Chinese identity and composed occupied records; less precise empty-state composition and weak visual affordance of data control. |
| Decision hierarchy | 22/25 | Clear task navigation and useful record detail; phone list header consumes 150 px; completed summary foregrounds the scheduled pickup. |
| Task completion and correction | 20/20 | Both supplied pets operated and corrected, one visit completed, new return visit created, linked history inspected, unfinished intake resumed. |
| Continuity and portability | 20/20 | Whole browser/server stop, cold reopen, offline save/reload, full export, fresh restoration, original downloads, next edit all succeeded. |
| Inclusive operation | 15/15 | Keyboard focus and activation, touch at 390/320, and actual doubled text/line height at unchanged phone widths remained usable. |
| **Total** | **95/100** | **Daily use: yes. World class: no.** |

The frozen rubric requires at least 85 plus the critical record/operation/continuity gates for daily use. World class requires at least 96, every category at least 90%, and no material defect. This product misses both the total threshold and the hierarchy category threshold: 22/25 is 88%. No critical data-loss or wrong-record action remained unresolved.

## Source and review independence

The reviewed app is the four-file frozen application at `docs/reviews/v08/skill-cold-261/app`. Exact file copies were served from `.artifacts/novice-adoption-cold-266/input/app` on the reviewer's own localhost port 25420. The app source was not edited. The independent reviewer read the neutral setup and the authorized native input only; operator iterations, explanations, scores, and prior evidence reports were excluded.

The full baseline is retained at `evidence/v08/novice-adoption-cold-266/inputs/final-native-work.json` (1,219,040 bytes). It contains three appointments, an unfinished intake, long original instructions, history, and original JPEG media. All changes were made through ordinary visible inputs and actions. The browser received no direct application-state injection.

The final reviewer export is `evidence/v08/novice-adoption-cold-266/downloads/reviewer-final-native-work.json` (1,564,658 bytes), with four appointments and one unfinished intake. It preserves the complete original and reviewer-added work.

## First glance and visual craft

At 1440 × 900, the off-white background, deep green action colour, paw mark, and Chinese display typography establish a recognisable grooming-studio identity. Appointments, intake drafts, and history are easy to distinguish. The date navigation and page title form a sensible pair, and the create action is visible.

The empty workspace is less assured than the occupied product. A large lightly outlined panel repeats the create action already available in the header. It consumes attention without adding useful decision content. The data-transfer control appears as three widely spaced dots without a strong button boundary. Its accessible name is clear, but the visual treatment gives a weaker clue to its purpose.

At 390 × 844, the list's brand, navigation, and actions occupy three header rows totaling 150 px. The action row leaves substantial space empty on the left. At 320 × 760, the same header remains and the date control wraps under the title. Every primary control fits, but the customer work begins lower than necessary.

Actual use resolved one initial question positively: the record detail screen collapses its header to approximately 62 px in one row. Long instructions, photos, and visit actions receive more space there. The mobile list retains the taller arrangement after importing real appointments.

Evidence: `first-1440`, `first-390`, `first-320`, `today-populated-390`, `today-populated-320`, and `ali-record-touch-390` in the paired screenshot/semantic records.

## Ordinary records and operations

### Ali: correction, work, completion, and second visit

Ali's supplied record included the customer, pet age/weight, appointment time, long handling instructions, full pickup instructions, original photograph, and prior history. I read the complete paragraphs and opened the original download through the browser. The original is a black pug against a yellow background, wearing a grey knit garment: a real retained JPEG, not a decorative substitute.

I corrected the scheduled pickup from 16:20 to 16:35 and appended a complete handoff correction. The uncommitted form, saved state, and acknowledgement were captured separately. Starting the grooming changed the status to work in progress. The completion form accepted a full completion note and the actual handoff time of 16:38. Saving it changed the appointment to completed and reduced the pending count.

History then showed both completed pets. From Ali's history I used the repeat-booking action, which prefilled the customer, pet, handling instructions, and original photograph. I created a new visit for December 29 at 10:00 with a 12:00 pickup and updated instructions. The new booking remained linked to the earlier work. Later, while offline, I changed this visit's pickup to 12:10, saved, reloaded, and read the correction and original media again.

The completion information is stored and readable. Its hierarchy needs improvement: the completed card and main summary still show 16:35 under 接回, while the actual 16:38 handoff appears inside the lower history disclosure. Once a visit is complete, the summary should explicitly show the actual handoff and distinguish any retained plan.

### Matcha: existing return visit and next edit after restoration

Matcha's original record includes a full three-paragraph handling note, a multi-item pickup instruction, customer details, a completed first visit, and a future December 22 booking. I read both visits and downloaded/opened the original photograph of a golden retriever outdoors with a flower.

The return visit was corrected to an 11:45 pickup with a complete note about the authorised family pickup and required items. After native export and restoration in a fresh profile, I reopened that same visit, inspected the existing 11:45 value, changed it to 11:50 with a further full note, saved, reloaded, and read the resulting history. This was a meaningful next edit on restored work.

### Migo: unfinished intake

The supplied Migo intake already contained the customer, puppy, appointment, treatment, handling details, and pickup note. I resumed it, added quiet-arrival and low-blower instructions, retained the pending-photo context, changed pickup to 12:15, closed it, and reopened it.

Before the complete cold stop I added a further towel/pickup note and deliberately left the intake unfinished in the open form. The first snapshot showed 正在暫存…. I waited for the committed acknowledgement 草稿已儲存 and captured that separately before closing the entire browser and server. The draft reopened with all content and the 12:15 time, and later survived native export/restoration.

## Continuity and original media

The cold test closed the owned browser, static server, and worker process. A new worker restarted the same origin and reopened the same persistent profile. Today's work and the unfinished intake remained available.

Offline reload succeeded after the app had been used online. I made the Ali return correction while the browser context was offline, saved it, reloaded while still offline, and read the new 12:10 value. A full native export was then downloaded from this state.

A separate fresh persistent profile initially showed zero records. Selecting the export produced an import preview with four appointments and one draft. I captured that preview before explicitly confirming import, then captured the acknowledgement and resulting work. Both original photographs were downloaded and opened again from restored records. Ali's JPEG remained 256,298 bytes at 1200 × 1600; Matcha's remained 325,690 bytes at 1200 × 1924. The complete notes, linked history, Migo intake, and subsequent Matcha edit also survived.

The record continuity score is full because each requested transition has affirmative observed evidence: committed save, cold reopening, disconnected work, complete transfer, original download/open, and the next edit.

## Keyboard, touch, and enlarged text

Chromium native controls were exercised with keyboard input and CDP-dispatched touch. At 390 and 320 px, touch opened records and closed the enlarged intake form. Keyboard traversal reached the form's native date/time fields and other inputs. Shift-Tab reached the close control; its focus outline measured 3 px in orange, and Enter activated it. Enter also opened the correction route.

Text stress doubled each visible element's computed font size and numeric line height while keeping the viewport unchanged. At 320 px the unfinished intake remained within the viewport and its bottom actions were reachable. At 390 px Ali's paragraph changed from 14 px/26.6 px to 28 px/53.2 px; document scroll width remained 390 px. Full instructions, media, and history could be reached by vertical scrolling.

These observations support the inclusive-operation score for the exercised Chromium surfaces. The evidence records the actual viewport and typography transformation, so the result can be reproduced directly.

## Actionable deductions

1. **Reclaim the appointment list's phone header height — 2 hierarchy points.** Put occasional data actions with existing controls and arrange navigation so the large empty left portion of the action row disappears. Judge the result with actual appointments at both 390 and 320 px.
2. **Promote actual handoff after completion — 1 hierarchy point.** A completed visit should show the actual 16:38 handoff explicitly in its main summary. Keep 16:35 visibly labelled as the plan if it remains useful.
3. **Give the data control a clear visual target — 1 craft point.** Use a restrained but recognisable button treatment or equally legible compact action; preserve its useful accessible name.
4. **Tighten the empty composition — 1 craft point.** Reduce the oversized empty panel and repeated create emphasis so the first screen has the precision of the occupied record view.

No source fixes were made in this review.

## Preserved first outcomes and runner events

The first history click script assumed an appointment-time label, but the history view used a date label. The timeout and screenshot remain in the native log. I inspected the actual view and used its observed date-labelled control; the product's history operation then succeeded.

A later worker had a 120-second execution deadline and was terminated before the final restored-record edit command began. I inspected the log and process inventory, confirmed that command had not started, resumed a new long-lived worker, reopened the restored record, and observed 11:45 before editing it to 11:50. The runner event and recovery evidence remain preserved. A rejected absolute working-directory request did not execute.

Import previews and the intake's pending-save state remain separate from committed outcomes. None was counted as a saved result.

The detailed file inventory, source linkage, durable process IDs, and replay instructions accompany this report in `evidence-index.md` and `reproduction.md`. The Phase A score and decisions are preserved in `app-verdict-sealed.json`.
