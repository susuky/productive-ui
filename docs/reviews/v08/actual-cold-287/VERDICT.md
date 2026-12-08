# Independent cold review 287 — sealed verdict

**Training Atlas: 76/100, conditional daily-use willingness, not world-class. Kanso: 83/100, conditional daily-use willingness, not world-class.** Both applications preserved substantial work through full import, editing, whole browser/server restart, and fresh installation. The final backup attempt after creating the new fresh-install records terminated Chrome in both applications. Instrumented repeats recorded `SIGSEGV`; a completed final download was not observed. This is a material unresolved part of the evaluated experience. Root cause remains undetermined.

Sealed on 2026-12-08 UTC after the final single-app native download attempts and before discussing these scores or conclusions with the parent. Task: `8e4d1d18759d4de98243fc4541d898a3`. The [rubric](RUBRIC.md) was fixed before either app was opened. No builder handoff, older review contents, scores, or findings were consulted. The complete source, native screenshots, operation receipts, original downloads, and failures are linked in [EVIDENCE.md](EVIDENCE.md).

## Fixed-dimension scores

| Dimension | Maximum | Training Atlas | Kanso | Basis |
| --- | ---: | ---: | ---: | --- |
| First glance and information hierarchy | 15 | 13 | 13 | Both blank states make a useful first action visible. Atlas presents the active workout clearly. Kanso establishes a calm writing surface, with some duplicated search and navigation chrome once populated. |
| Daily work and interaction flow | 25 | 20 | 22 | Complete records were created and edited. Atlas requires several nested actions to find workout originals; the separate workout/exercise/set attachment levels lack a visible inventory in the main record. Kanso's capture, writing, and original-file actions are direct, while similar long capture titles are hard to distinguish in search. |
| Reliability and continuity | 25 | 17 | 18 | Full restoration, drafts, meaningful Undo, original recovery, and new-record persistence succeeded. Later native downloads repeatedly terminated Chrome, including final full exports. Atlas also displayed a plan count inconsistent with the active session. |
| Responsive layout and accessibility | 20 | 13 | 17 | Ordinary 1440/390/320 layouts were operable. Atlas has actual collisions and obscured state at 200% text size. Kanso reflows the full text well, but long-title header truncation and enlarged persistent chrome consume substantial mobile space. |
| Craft and content presentation | 15 | 13 | 13 | Strong coherent visual systems, full content retained, and usable original media. Remaining density, truncation, and discoverability issues keep the experience below exceptional polish. |
| **Total** | **100** | **76** | **83** | Scores apply to the observed supplied runtime and complete journeys. |

The predefined world-class gate required at least 90 points, every dimension at least 80% of its maximum, and no severe unresolved essential scenario. Neither application meets that gate. The Chrome crash records establish the failed user outcome and process signal; they do not establish which component caused the fault.

## Daily-use decisions

### Training Atlas — conditional

I would use the ordinary-size desktop and phone workout logger for these records. A full ten-set session, meaningful per-set values, workout notes, original setup images, and an unfinished plan all survived the tested continuity paths. The next useful action is usually visible, and the distinction between planned sets and recorded sets is useful during training.

I would hold adoption as my sole daily workspace until the final export interruption is resolved and the 200% text layout stops obscuring workout state. A large-text user currently encounters a Finish button over the date/progress and merged navigation/column labels. Those are daily-reading defects, not just differences in visual taste. [Normal 320-pixel logger](../../../../evidence/v08/actual-cold-287/screenshots/atlas-06-plan-320.png) · [200% text at retained 320-pixel width](../../../../evidence/v08/actual-cold-287/screenshots/atlas-13-text-only-200-stable-320.png)

### Kanso — conditional

I would choose Kanso for this writing and workshop-planning flow once the final export failure is resolved in the intended runtime. Long Traditional Chinese prose, original diagrams, CSV/text attachments, keyboard search, quick capture, and mobile reading work together well. The full new retrospective remained intact after a complete browser/server restart, including all 23 nonblank body lines, its title, the 1000 × 700 original image, and both download links.

The remaining UI work is narrower than Atlas's: distinguish similar capture results, reduce repeated search chrome, and give enlarged mobile titles a more economical header. The repeated final-export browser termination prevents an unconditional daily-use endorsement today. [New full writing record](../../../../evidence/v08/actual-cold-287/screenshots/kanso-22-new-complete-reloaded.png) · [Original diagram and CSV in the new fresh-install record](../../../../evidence/v08/actual-cold-287/screenshots/kanso-45-fresh-new-original-media.png) · [Reopen verification](../../../../evidence/v08/actual-cold-287/fresh-final-verification.json)

## Findings ordered by impact

### R-01 — high, both applications: native download/export can terminate the whole review browser

The original offline Kanso attachment attempt ended with `download.saveAs: Target page, context or browser has been closed`; the subsequent Atlas-first offline attempt did the same. Later, an online Atlas backup after the final responsive captures also closed the browser. An instrumented single-app Atlas repeat recorded Chrome PID **1447788**, exit code **null**, signal **SIGSEGV**, immediately after its blob download began.

The final native-CDP attempts retained their begin/progress events. Atlas PID **1461783** received **242,223 of 242,223 bytes**, stayed in `inProgress`, and exited with **SIGSEGV** before a `completed` event. Kanso PID **1462929** began its server workspace ZIP download with **365,975 total bytes**, received **0 bytes** in the observed events, and exited with **SIGSEGV**. Both final waits ended without a native completion event. The stderr listeners captured no bytes; the empty logs are retained. Earlier uninstrumented exits have no captured exit code or signal and are explicitly recorded that way.

This blocks the final completed-work export in the tested environment. The earlier complete exports were successfully imported into the fresh installations; all 13 supplied originals were then downloaded again successfully. Saved work also survived later restarts. Those successes remain valid, alongside the later failure. Root cause is **undetermined**; the initial explanation that forced offline emulation alone caused the problem was withdrawn when an online attempt reproduced it.

Evidence: [original operation failures](../../../../evidence/v08/actual-cold-287/operation-failures.json), [online failure record](../../../../evidence/v08/actual-cold-287/browser-exit-failure-record.json), [instrumented single-app lifecycle](../../../../evidence/v08/actual-cold-287/final-browser-lifecycle.json), [native begin/progress and SIGSEGV records](../../../../evidence/v08/actual-cold-287/native-final-browser-lifecycle.json), [final export outcomes](../../../../evidence/v08/actual-cold-287/native-final-export-results.json), [Atlas stderr](../../../../evidence/v08/actual-cold-287/logs/native-final-atlas-chrome-stderr.log), [Kanso stderr](../../../../evidence/v08/actual-cold-287/logs/native-final-kanso-chrome-stderr.log).

Acceptance for closing this finding: the same saved workspace exports through the visible native control after a whole browser/server restart, the browser stays alive, and its download reaches `completed`. Preserve the full originals and unfinished work in that resulting archive.

### A-01 — medium, Atlas: 200% text produces collisions in essential workout chrome

At retained CSS widths of 390 and 320, all measured text-bearing elements were doubled through actual computed font sizes. At 320, Finish covers part of the date and progress, the Reps/RPE column labels collide, and bottom navigation words run together. The workout title truncates heavily. The keyboard still reached a 32-pixel Reps input, but the surrounding state became harder to interpret.

The ordinary 320-pixel layout is much better: separate controls, clear load/repetition values, and a visible Log target. The defect emerges under enlargement. The native Chrome 200% page-zoom condition was also retained separately; it is not substituted for the text-only condition.

Evidence: [320 text-only](../../../../evidence/v08/actual-cold-287/screenshots/atlas-13-text-only-200-stable-320.png), [390 text-only](../../../../evidence/v08/actual-cold-287/screenshots/atlas-13-text-only-200-stable-390.png), [keyboard at 320 text-only](../../../../evidence/v08/actual-cold-287/screenshots/atlas-14-text-only-200-keyboard-320.png), [computed measurements](../../../../evidence/v08/actual-cold-287/text-only-200-stable-measurements.json).

Acceptance: date, recorded/remaining count, Finish, column labels, values, and primary navigation remain separately readable at 200% text and 320 CSS pixels. Allow the header and table labels to reflow instead of overlapping.

### A-02 — medium, Atlas: the home plan count disagrees with the active session

The imported active Lower A card showed **Plan · 10 sets**, while the actual unfinished session contained six sets: first 0/6, later one recorded plus five remaining. The discrepancy survived ordinary work. A user estimating the remaining workout from Today receives a different number from the session itself.

Evidence: [home card with Plan 10](../../../../evidence/v08/actual-cold-287/screenshots/atlas-04-populated-home-1440.png), [same unfinished session at 0/6](../../../../evidence/v08/actual-cold-287/screenshots/atlas-06-plan-320.png), and the `complete-ten-sets-and-search` / `fresh-complete-native-save-and-finish` operation results in [operations.jsonl](../../../../evidence/v08/actual-cold-287/operations.jsonl).

Acceptance: the active-workout card derives the total from the active session or clearly distinguishes the referenced template total from the session's actual planned sets.

### A-03 — medium, Atlas: originals are difficult to discover at the correct attachment level

All three supplied originals were recoverable. Finding them required the workout header's More actions, then Workout images and videos, then Preview attachment, then Download original. Exercise and set menus also offered images/attachments, but those locations were empty for the supplied workout-level files. The main workout did not expose a clear existing-media inventory, so a first-time reader can choose the wrong level and conclude there is no media there.

Evidence: [empty exercise attachment dialog](../../../../evidence/v08/actual-cold-287/screenshots/atlas-16-native-media-dialog.png), [actual workout original](../../../../evidence/v08/actual-cold-287/screenshots/atlas-22-original-squat-full.png), [fresh restored original](../../../../evidence/v08/actual-cold-287/screenshots/atlas-46-fresh-restored-bench-setup-avery.png).

Acceptance: expose the existing attachment count or thumbnail alongside the workout's existing actions, with a direct path to the originals. Keep workout/exercise/set ownership clear without adding a separate explanatory row.

### K-01 — medium, Kanso: similar long capture results are visually indistinguishable

Searching `西側門` found three records with the same long generated title and near-identical leading body excerpt. The first two also shared the same notebook label. Their differing attachments were not visible in the result, and no date distinguished them. Finding the desired original therefore required opening similar records in turn. This matters with the supplied full content, where those records are distinct and contain different original file combinations.

Evidence: [native keyboard search results](../../../../evidence/v08/actual-cold-287/screenshots/kanso-23-keyboard-search-content.png), [original note/file map](../../../../evidence/v08/actual-cold-287/kanso-fixture-record-map.json).

Acceptance: show a useful differentiator for colliding results, such as the relevant attachment name or modified date, and avoid repeating the same long prefix as both title and excerpt.

### K-02 — low, Kanso: enlarged mobile headers consume space and truncate the current title

Text-only 200% remained readable in the document, including the long original prose. The navigation title truncated while the full document title consumed several large lines. At native 200% page zoom in the 320-pixel physical viewport, the header used two rows and the fixed bottom bar used a substantial share of the available height. The document continued to scroll; the cost is reduced useful reading space and weaker orientation for similar titles.

Evidence: [390 text-only](../../../../evidence/v08/actual-cold-287/screenshots/kanso-13-text-only-200-stable-390.png), [native 200% at physical 320](../../../../evidence/v08/actual-cold-287/screenshots/kanso-09-native-200-320.png).

Acceptance: preserve an identifiable current title and compact secondary header actions under enlargement, while keeping the body text at the requested size.

### K-03 — low, Kanso: two adjacent search surfaces add chrome to the populated workspace

The desktop workspace shows a global workspace-search row in the left navigation and a second search/filter row above the note list. The latter has little visible scope information and uses a full row below the list header. The note list already carries title, notebook, time, selection, and action controls. The extra row reduces the visible record inventory and gives a new user two nearby search entry points to interpret.

Evidence: [populated desktop writing surface](../../../../evidence/v08/actual-cold-287/screenshots/kanso-22-new-complete-reloaded.png).

Acceptance: make the local filtering scope obvious through context, or expose it compactly in the existing list header until needed.

## Complete-work coverage

| Journey | Training Atlas | Kanso |
| --- | --- | --- |
| Blank first entry | Native local login and first-workout state inspected | Native first-note state inspected |
| Full initial import | Completed: 108 records, 3 originals, unfinished plan | Completed: 14 notes, 10 note originals, unfinished capture and original file |
| Full original reading/download | All 3 workout originals downloaded | All 10 note originals downloaded |
| Draft interruption | 65 kg first-set edit survived reload; plan remained unfinished | Full capture append and original file survived close/reload and later cold restarts |
| Meaningful Save/Undo | Delete recorded set → Undo delete restored 65 kg; notes Save verified | Paragraph Undo → Redo → reload preserved intended text; capture explicit Save later verified |
| Ordinary widths | 1440×900, 390×844, 320×740 operated and captured | Same widths, populated list, full document, touch, keyboard search |
| Native page zoom 200% | Actual Chrome zoom 2, DPR 2, CSS widths 720/195/160 | Same measured method |
| Text-only 200% | Retained CSS widths; measured computed sizes doubled; collisions observed | Retained CSS widths; body 17→34 px and full reflow observed |
| Whole cold restart | Owned browser and servers stopped; saved records reopened from the same private profile | Same, full writing record and draft reopened |
| Offline before first navigation | Offline configured before first app navigation with servers stopped; Chrome state anomaly retained | Same |
| Actual offline work | `navigator.onLine=false`, uncached fetch failed, full notes Save survived later restart | Same offline state; meaningful capture append survived later restart |
| Original while server stopped | 34,982-byte new-record bench original completed | 25,034-byte new-record original completed |
| Full current export used for fresh restore | Completed current local bundle: 225,806 bytes | Completed ZIP: 310,413 bytes |
| Fresh complete restore | Native completion: 125 records, 4 attachments | Native completion: 15 notes, 11 attachments, 1 draft with 1 file |
| All originals recovered after restore | All 3 original workout files downloaded again | All 10 original note files downloaded again; draft's 86-byte file also recovered |
| Genuinely new complete record after restore | New Lower B, four exercises, ten logged sets, 1,035-character notes, original squat image | New retrospective saved from full supplied working text, image and CSV attached |
| New records after another whole restart | All ten weights/reps/RPE values confirmed; notes matched exactly | All 23 nonblank body lines present; original 1000×700 image and both download links present |
| Final export of that new work | Failed before native completion; Chrome SIGSEGV reproduced | Failed before native completion; Chrome SIGSEGV reproduced |

The successful restore inputs are [Atlas current complete archive](../../../../evidence/v08/actual-cold-287/downloads/atlas-current-complete-after-cold.atlas) and [Kanso complete archive](../../../../evidence/v08/actual-cold-287/downloads/kanso-complete-after-cold.zip). The earlier `atlas-complete-before-cold.atlas` and `atlas-complete-after-cold.atlas` files are historical server-row downloads, retained as part of the original attempt. The correct fresh restore used the direct current Create backup download.

## New records used to exercise real work

The first Atlas record was **Upper C — afternoon technique consolidation**, 52 minutes, four exercises and ten explicitly logged sets. Its complete notes included warmup, individual loads/repetitions/RPE, rest, technique observations, the original bench image, and a next-session decision. A later offline paragraph survived the fresh restore. The new Kanso execution plan contained 1,200 characters of business content covering purpose, time, owners, schedule, supplies, costs, access, evidence, and handoff, plus the original diagram. [Full input](../../../../evidence/v08/actual-cold-287/new-workshop-record.txt).

After fresh restore, the separate **Lower B — controlled return after the move** session used these values:

| Exercise | Recorded loads | Repetitions | RPE |
| --- | --- | --- | --- |
| Barbell Squat | 80 / 80 / 77.5 kg total | 5 / 5 / 6 | 7 / 7.5 / 8 |
| Romanian Deadlift | 55 / 55 / 52.5 kg total | 8 / 8 / 10 | 7 / 7.5 / 8 |
| Dumbbell Rear Lunge | 14 / 14 kg per hand | 8 / 8 | 7 / 8 |
| Dumbbell Standing Calf Raise | 12 / 12 kg per hand | 12 / 12 | 7 / 8 |

It had a distinct session ID, date, 61-minute duration, 1,035-character notes, and the original squat setup image. [Settled values after whole restart](../../../../evidence/v08/actual-cold-287/fresh-final-settled-sets.json) · [Full notes reopened](../../../../evidence/v08/actual-cold-287/screenshots/atlas-47-fresh-new-reopened-notes.png).

Kanso's distinct fresh-install retrospective **試行後復盤與下一場安排** covered observations from twelve participants, retained and changed procedures, actual material balances, named owners and deadlines, and handoff criteria. Its capture was explicitly saved with the original diagram and budget CSV. The earlier imported unfinished capture was first verified intact, then deliberately submitted as its own note; its text and original 86-byte attachment remained available. [Complete retrospective input](../../../../evidence/v08/actual-cold-287/fresh-workshop-record.txt) · [Capture before Save](../../../../evidence/v08/actual-cold-287/screenshots/kanso-43-new-fresh-complete-capture-before-save.png) · [Post-restart full-content verification](../../../../evidence/v08/actual-cold-287/fresh-final-verification.json).

## Original files and native proof

Atlas originals were **squat-setup-205.png — 35,551 bytes**, **hotel-carry-route-avery.png — 37,775 bytes**, and **bench-setup-avery.png — 34,982 bytes**. Kanso's supplied ten note attachments included the 25,034-byte workshop diagram, 309-byte budget CSV, 287-byte doorway text, 2,767-byte full workshop notes, and 119-byte tool list, with the original repeated attachments retained by their individual note associations. Every one was downloaded through its visible UI link before and after complete restore. [All thirteen fresh recovery receipts](../../../../evidence/v08/actual-cold-287/fresh-restored-original-downloads.json).

The evidence set contains **113 full native viewport screenshots** and **39 completed Playwright native download receipts**. The final CDP attempts are additional failed receipts, recorded separately with native progress and process exit information. No screenshot was cropped or composited. No new hash/checksum/fingerprint scheme was introduced. Existing archive metadata is retained as received.

## Method corrections and original failures

The chronological log retains eleven operation failures, plus tool rejections and the final CDP outcomes. Selector failures included `Undo` versus the actual `Undo delete`, an initially hidden exercise menu, and button-versus-link / visible-label-versus-accessible-label mismatches. Those are harness failures, not scored product defects. A synchronous filesystem callback mistake and the assumption that the Atlas bundle was ZIP were also corrected without changing application source.

The first text-only enlargement attempt used inline styles; Kanso's editor normalized some paragraph styles back to baseline. Those original images and measurements remain. The accepted text-only pass used a temporary external stylesheet, retained the CSS viewport, doubled actual computed font sizes without CSS zoom or transforms, and measured again after the screenshot. All accepted measurements reported doubled text. Native Chrome page zoom remained its own separate measured condition.

A direct multiline contenteditable `fill` initially retained only the first line in Kanso. A real clipboard paste through Ctrl+V entered the complete 1,200-character record, which survived reload. The original input-method failure is retained; it was not reported as loss during normal paste. One post-restart collection saw an empty squat-weight locator before the UI settled; the later native accessible tree and the separate settled-values receipt show 80 / 80 / 77.5, with the original incomplete receipt preserved.

For the strict offline start, the browser was launched with offline requested before navigation and both app servers stopped. The explicit CDP check showed `navigator.onLine=false` at `about:blank`, then Chrome reported true after origin navigation. The apps nevertheless loaded from their saved local state while their servers were absent. Offline emulation was reapplied on the app pages, where `navigator.onLine=false` and an uncached fetch failed; actual edits were then made and persisted. The differing values and all failed downloads remain in the log. The final verdict does not claim an uninterrupted successful emulated-offline download path.

## Runtime, source, and closeout

Only the extracted frozen candidate copies were used: `.artifacts/actual-cold-287/atlas-source`, `atlas-dist`, `kanso-source`, `kanso-dist`, and the supplied review launchers. No evaluated candidate source was changed or rebuilt. Formal `/home/nvidia/ping/training-atlas` and `/home/nvidia/ping/kanso` remained read-only; dependency links were created inside the owned copies. All app state and browser profiles lived below this review's private evidence directory.

Owned ports were Atlas 25760 / fresh 25764, Kanso 25761 / fresh 25765, preview 25762 / 25766, and Chrome CDP 25769. The owned servers and browsers were stopped and awaited. All seven ports were closed in the final probe. A server child handle retained at the instant of collection already had exit code 0. [Resource closeout](../../../../evidence/v08/actual-cold-287/resource-closeout.json). The remaining durable worker is being closed and drained after report sealing; its final status receipt is recorded separately.

The concrete release priorities are: resolve the reproduced native-download browser termination; make Atlas's enlarged workout state reflow; reconcile its plan count; expose its original media at the correct level; and improve Kanso's similar-note search discrimination. Those changes target the observed cost of real work and the failed final continuity step.
