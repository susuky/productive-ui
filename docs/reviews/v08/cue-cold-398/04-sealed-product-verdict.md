# CUE — independent sealed product verdict, reviewer 398

**85/100. Daily adoption: conditional. World-class UX: no.**

The strongest result is continuity: complete working shows, long notes, drafts, order changes and recorded history survived ordinary editing, whole-browser offline restarts and fresh recipient imports. Both branches produced real continued work through the UI. The product is visually coherent and pleasant to operate on desktop and phone.

The adoption condition is an explicit way to withdraw or cancel an already saved cue while retaining its record. The tested saved-cue controls provide completion, movement and editing; the editor provides close, discard and save. The current workflow would make a cancelled cue look completed or require a convention in its title/notes. That is consequential in a cue sheet that changes throughout rehearsal.

The design also has room to improve phone reading density, the fit and finish of exported draft descriptions, and focus handoff immediately after a dialog closes. These are concrete reasons for the score below the exceptional-product band.

## Independent scoring

The criteria and weights were sealed in [00-sealed-criteria.md](00-sealed-criteria.md) before candidate exposure. First encounters were separately sealed in [02-first-impressions-empty.md](02-first-impressions-empty.md) and [03-first-impressions-working.md](03-first-impressions-working.md).

| Category | Score | Basis |
| --- | ---: | --- |
| First impression and visual craft | 15/20 | Recognisable forest-green, cream and lime composition; clear time/action hierarchy. Working first impression was 7.5/10. Chinese type, metadata and toolbar composition feel practical rather than exceptional. |
| Core working/editing experience | 21/25 | Real cue edits, creation, movement, completion, search, show creation and archive recovery worked. Saved cues lack an explicit cancel/remove control in the observed task surface. Archive is inside the collapsed date/stage-management section. |
| Recovery and continuity | 24/25 | Full edits, Undo, Redo, readable before/after history, version restoration, drafts, native transfer and offline restart succeeded. A rapid dialog-close/keyboard-focus transition reopened Data on its first attempt; the unchanged work and successful settled retry were retained. |
| Phone experience | 13/15 | Real 390×844 and 320×640 work, long-note editing, fixed save controls and draft continuation were usable. The next cue repeated immediately in the list makes the first working screen taller than necessary. |
| Daily adoption and world-class coherence | 12/15 | The main workflow is learnable and trustworthy for local show work and shift handoff. Cue cancellation, compact phone scanning, and exported draft wording remain meaningful daily costs. |
| **Total** | **85/100** | Strong working product, with identifiable adoption and polish gaps. |

**Aesthetic first impressions remain unchanged:** empty state 7.8/10; working desktop 7.8/10; working phone 7.3/10; overall working impression 7.5/10.

**Daily adoption decision:** I would use the current product for a stable show whose revisions mainly change wording, responsibility, order and completion. For a heavily revised master cue sheet, I would first add a clear cancelled/withdrawn cue operation and status. The complete offline and recipient workflow is already a convincing reason to adopt.

**World-class decision:** no. The current result has a strong working foundation. Exceptional quality would require the ordinary cue lifecycle to be complete, the small-screen composition to expose more useful sequence at first glance, and the same language quality in the handoff artifact as in the main UI.

## What was actually used

Candidate, served read-only:

`/home/nvidia/ping/productive-ui/docs/reviews/v08/skill-cold-394/candidate/`

The complete six-file static candidate was served directly with its local font. No source/dist/assets copy or build was created. The default URL was used, without query parameters.

The neutral entry was:

`docs/reviews/v08/skill-cold-394/REVIEWER-START.md`

All four supplied native workspaces were read in full. The two complete continued workspaces were imported through the UI into separate empty browser profiles and used as the working branches. Original native data, long working notes, drafts, history and media filenames were carried in those full payloads. No shortened fixture replaced the working show.

| Branch / stage | Shows | Tasks | Drafts | History entries |
| --- | ---: | ---: | ---: | ---: |
| Primary original input: `00-primary-input.json` | 7 | 23 | 3 | 56 |
| Primary supplied continuation: `21-primary-complete-output.json` | 8 | 25 | 4 | 76 |
| **Primary reviewer final output** | **8** | **27** | **2** | **87** |
| Alternate original input: `00-alternate-input.json` | 7 | 26 | 4 | 52 |
| Alternate supplied continuation: `23-alternate-complete-output.json` | 7 | 27 | 4 | 53 |
| **Alternate reviewer final output** | **8** | **29** | **2** | **61** |

The four input files are under `evidence/v08/skill-cold-394/`. Final facts, full remaining drafts and show titles are retained in [54-native-output-observations.json](../../../../evidence/v08/cue-cold-398/54-native-output-observations.json).

The product source, product Skill, author review, published scores and supplied producer screenshots remained unopened throughout this verdict. The generic WebCodex operating skill and root project instructions were read after the independent criteria were sealed.

## Complete usable deliverables

- [30-primary-final-complete-output.json](../../../../evidence/v08/cue-cold-398/30-primary-final-complete-output.json) — 93,717 bytes; 8 shows, 27 tasks, 2 drafts, 87 history entries.
- [52-alternate-final-complete-output.json](../../../../evidence/v08/cue-cold-398/52-alternate-final-complete-output.json) — 60,032 bytes; 8 shows, 29 tasks, 2 drafts, 61 history entries.
- [29-primary-handoff.md](../../../../evidence/v08/cue-cold-398/29-primary-handoff.md) — the actual application-generated human-readable handoff.
- [controller.log](../../../../evidence/v08/cue-cold-398/controller.log) — live observations, full input payloads, first failed attempts, native output locations, environment observations and resource events.

Each JSON deliverable is a complete native workspace. The two branches stay separate.

### Primary work added

The LX 41 title now says that GO follows the actor reaching the mark. Its original long rehearsal instructions remain, with an added handoff clarification. The inherited backstage-crossing draft was completed as a real 18:55 task for 杜若. The tour handoff gained a recorded offline update about the yellow key tag and B2 microphone case, and the key handoff was moved before the walk-through. A fresh recipient resolved the inherited drip-tray/work-light draft into a 21:25 task with the C3 storage decision.

### Alternate work added

The complete inherited long opening-cue draft was continued on the phone, including the original Unicode strings and the existing numbered handoff, then saved. A new 12/13 rehearsal show and a paper-window/handheld-light cue were created. The new show was archived and recovered. Its separate black-box-show handoff draft was continued at native browser 200%, transferred to a fresh phone recipient, completed at 21:28, and read again after reload.

Two original pending drafts remain in each final branch: the Riverbank subtitle/offline-playback draft and the Cloudbank reserved-seat/rain-mat handoff draft. Their full text remains in the final files.

## Working rounds and native evidence

All evidence paths below are under `evidence/v08/cue-cold-398/`. Every material edit/recovery round has a full native output, in addition to screenshots and recorded UI text.

| Round | Before → actual action → observed result | Full native output(s) |
| --- | --- | --- |
| Primary import | Empty profile exported first. Preview showed 8 shows / 4 drafts. Import restored the retained 12/12 work context. | `02-empty-primary-before-import.json`, `06-primary-imported-complete.json` |
| LX 41 editing | Read the complete existing long note. Changed the misleading short title to actor-standing GO and appended an explicit call-and-response note. | `08-primary-lx41-edit-complete.json` |
| Undo and Redo | Undo restored the old title and complete old note; Redo restored the new title and appended note. | `09-primary-undo-complete.json`, `10-primary-redo-complete.json` |
| History restoration | Opened the full before/after entry, restored the prior version, then undid that restoration to keep the intentional revision. | `13-primary-history-restored-complete.json`, `14-primary-history-recovered-complete.json` |
| Existing draft | Continued the backstage-crossing draft with owner, time and notes; closed it; reloaded; reopened it at 390px; then saved it as a cue. | `16-primary-draft-retained-complete.json`, `17-primary-phone-draft-saved-complete.json` |
| Cue progression | Phone “complete, next” moved from the 17:45 preparation to the new 18:55 cue; Undo restored the prior next cue and completion count. | `18-primary-cue-progress-complete.json`, `19-primary-phone-recovered-complete.json` |
| Whole-browser offline work | Closed the whole browser and server. Relaunched to about:blank, set the context offline before the first application navigation, reopened the full show, and made a real note edit. | `21-primary-offline-edit-complete.json` |
| Offline draft/restart | Continued an inherited draft offline; closed the whole browser again; relaunched offline from about:blank; read the saved draft on phone. | `22-primary-offline-draft-complete.json` |
| Urgent order/rejoin | Moved key handoff ahead of walk-through. Restarted the server, reconnected and reloaded. The new order remained. | `24-primary-reordered-offline-complete.json`, `25-primary-ready-for-recipient-complete.json` |
| Fresh primary recipient | Exported a genuinely empty recipient profile, imported the complete native file, read the inherited draft and completed it as new work. | `26-empty-recipient-before-import.json`, `27-primary-recipient-imported-complete.json`, `28-primary-recipient-complete-output.json`, `30-primary-final-complete-output.json` |
| Alternate import | Separate empty profile, complete alternate file, retained branch-specific shows, two Riverbank drafts, history and cue order. | `31-empty-alternate-before-import.json`, `33-alternate-imported-complete.json` |
| Long phone draft | Opened the row’s visible Continue control, read the full original draft, appended the third handoff instruction at 320×640 and saved. | `35-alternate-long-draft-saved-complete.json` |
| Keyboard first attempt/recovery | First immediate transition reopened Data; saved state stayed unchanged. After closing and letting focus settle, Enter on focused Undo worked, and Enter on Redo restored the full note. | `36-alternate-first-keyboard-attempt-complete.json`, `36b-alternate-keyboard-undo-complete.json`, `37-alternate-keyboard-redo-complete.json` |
| Search | Global search found a show from its original media filename. Cue search found a task from “黑色袋” in its full note. An empty query result offered “show all”; clearing restored the working list. | Read-only observations `38`, `39`, `40`; continuing full state in `42` |
| New show and cue | Created the 12/13 rehearsal with date, lead, doors/start and complete notes; added the paper-window/handheld-light cue. | `42-alternate-new-show-complete.json`, `43-alternate-new-cue-complete.json` |
| Archive recovery | Expanded date/stage-management details, archived the new show, inspected the filtered view and undid the archive. Its cue remained. | `45-alternate-archived-complete.json`, `46-alternate-archive-recovered-complete.json` |
| Native 200% work | Used native Chrome zoom on the owned display, opened and continued an inherited draft, and retained it for handoff. | `49-alternate-native200-draft-complete.json` |
| Fresh alternate recipient | Empty phone profile exported, full alternate imported, draft read and completed, then reloaded and read again through the editor. | `50-empty-alternate-recipient-before-import.json`, `52-alternate-final-complete-output.json` |

## Visual evidence and interpretation

### Desktop and phone first views

[04-working-desktop-first.png](../../../../evidence/v08/cue-cold-398/04-working-desktop-first.png) and [05-working-phone-first.png](../../../../evidence/v08/cue-cold-398/05-working-phone-first.png) show the live first working encounter.

The next-cue time is the strongest visual anchor. A cue title, department/person, preparation state and completion action read as one working unit. The chronological show rail provides useful context without elaborate navigation. Warm off-white surfaces and restrained rules keep the information readable.

On phone, the current next cue occupies a large card and then appears again as the first list row. The screen spends substantial height repeating the same cue. The short toolbar uses icons efficiently, but versions, continuation, search and recovery have a more mechanical feel than the main cue card. This is the main visual opportunity: expose more sequence while keeping the next action unmistakable.

### Long content and editing

[07-lx41-editor-before.png](../../../../evidence/v08/cue-cold-398/07-lx41-editor-before.png) shows the original long rehearsal note. The text area grows into a readable editing surface; save/discard remain available.

[16-draft-reopened-phone.png](../../../../evidence/v08/cue-cold-398/16-draft-reopened-phone.png), [34-long-draft-editor-phone.png](../../../../evidence/v08/cue-cold-398/34-long-draft-editor-phone.png) and [35-long-draft-edited-320.png](../../../../evidence/v08/cue-cold-398/35-long-draft-edited-320.png) show real inherited drafts, including the end of the long note at 320×640. The original paragraphs, Unicode and new text were readable; the save control stayed reachable.

### Native browser zoom

The owned browser was changed with native X keyboard events, rather than CSS scaling. Recorded measurements:

| State | innerWidth | innerHeight | devicePixelRatio | Visual viewport width |
| --- | ---: | ---: | ---: | ---: |
| 100% | 1440 | 900 | 1 | 1425 |
| 200% | 720 | 450 | 2 | 712.5 |

At 200%, document width was 712 CSS px. [47-native-browser-200-percent.png](../../../../evidence/v08/cue-cold-398/47-native-browser-200-percent.png) shows the work view; [48-native200-draft-before.png](../../../../evidence/v08/cue-cold-398/48-native200-draft-before.png) shows the actual editor. The two-pane desktop arrangement remains at that effective width, and the next-cue action requires vertical scrolling. The draft editor remains usable with a fixed footer. Native zoom was reset to 100% before recipient work.

## First failures and their practical effect

### Rapid dialog-to-keyboard focus handoff

The first keyboard Undo attempt followed: export, close Data, focus Undo, press Enter. The Data dialog reopened instead of applying Undo. [36-alternate-keyboard-undo.png](../../../../evidence/v08/cue-cold-398/36-alternate-keyboard-undo.png) preserves the first screen. The immediately captured native file, `36-alternate-first-keyboard-attempt-complete.json`, retains the saved long note and the same latest history as the pre-attempt output.

The following click on the background Data control timed out because the reopened modal intercepted it. That original timeout remains in the controller log.

Recovery was to export from the already-open dialog, close it, allow 300 ms for focus to settle, focus Undo, and press Enter. Recorded focus was the Undo button before the action and the Redo button afterward; no dialog remained open. The actual note reverted to its earlier saved text. The corresponding Redo restored the complete draft-derived note and new third instruction.

The observed issue is a rapid focus-transition problem. The ordinary settled keyboard action worked. It caused an extra close/retry, with no work loss in the captured native state.

### Initial automation label mismatch

The first attempt to open the inherited alternate draft requested an “Edit” button. The UI correctly labelled that row “Continue” because a draft existed. The timeout and first unchanged screen are retained under round 34. Reading the visible control and using its actual label opened the complete draft. This was a reviewer automation assumption and does not lower the product score.

### Saved-cue cancellation gap

The saved-task editor’s full button set was close, discard and save. The list offered completion, earlier/later movement and editing. [29-saved-task-editor-actions.png](../../../../evidence/v08/cue-cold-398/29-saved-task-editor-actions.png) and the corresponding recorded buttons preserve that observation.

A cancelled cue needs a distinct outcome during rehearsal. Adding that action to the relevant cue surface would directly improve adoption. Completion is already a clear existing state; cancellation deserves equally clear treatment.

## Handoff quality

The native handoff paths are the product’s strongest completion mechanism. The primary fresh recipient imported 8 shows and 3 pending drafts, then continued actual work. The alternate fresh phone recipient imported its separate 8-show branch and 3 drafts, then resolved the intended draft. Both final exports retain 2 pending drafts for later work.

The human-readable handoff includes the full active notes, tasks, chronological work-log text and pending draft text. Its pending-draft section uses internal English names such as `time`, `title`, `owner`, `team`, `critical` and `notes`. Plain-language labels matching the UI would make the exported document easier to use under handoff pressure.

## Scope of the verdict

Observed viewports were 1440×900, 390×844 and 320×640, plus actual native Chrome 200%. All material edits used the rendered UI. Native files were exported through the product. The complete working records referenced original media filenames; this review continued those references as present in the supplied native workspaces.

No product source changes were made. No product source or product Skill was used to explain away a failed first interaction or adjust the score. The score above is sealed from this observed product session.

## Runtime record

WebCodex project: `local/productive-ui`  
Task: `2ebca727243e47bfb30829247f549d6c`  
Managed controller: `5d043dc9195343808d429afd02f13187`  
Controller PID: `614927`  
Owned display: `:398`  
Owned service: `127.0.0.1:27460`  
Candidate: `docs/reviews/v08/skill-cold-394/candidate/`  
Evidence: `evidence/v08/cue-cold-398/`  
Review documents: `docs/reviews/v08/cue-cold-398/`

Root filesystem capacity was 75% at startup and at the final native-output observation. Normal resource closure, removal of owned profiles and the final drained cursor are recorded separately in the runtime handoff after this verdict.
