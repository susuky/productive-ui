# Training Atlas — independent verdict 298

## Decision

**I would adopt Training Atlas for my daily training log and program notes. It does not reach my world-class threshold: 84.4/100.** The first view is compelling, routine logging is dependable, and the completed native transfer retained the complete business record. The main gaps are the interrupted-restore experience and the amount of usable workout space on a short phone with enlarged text.

This judgment was sealed after completing the full native journey and before reading implementation code, producer reports, earlier verdicts or the Productive UI Skill. The weights and threshold were fixed in `CRITERIA.md` before either UI was opened. World-class requires at least 90/100, every dimension at least 8/10, and no meaningful normal-work loss or recovery blocker.

| Criterion | Weight | Score /10 | Weighted points |
|---|---:|---:|---:|
| First view, hierarchy, motivation | 15 | 9.0 | 13.5 |
| Complete daily workflow | 30 | 8.6 | 25.8 |
| Durable content and recovery | 25 | 8.2 | 20.5 |
| Search, navigation, clarity | 15 | 8.6 | 12.9 |
| Small screens, keyboard, enlargement | 15 | 7.8 | 11.7 |
| **Total** | **100** | | **84.4** |

## What makes daily adoption credible

The initial Today screen gives the unfinished workout the strongest position and an obvious Continue workout action. It says 0 sets recorded out of 6, keeps the session in progress, and supplies recent work and exercise progress without burying the next action. The cyan accent and dark surface hierarchy have a consistent identity. This is a useful first screen for a returning trainee: I can distinguish planned work, today's completed work and past sessions immediately. Evidence: `screenshots/atlas-first1440.jpg`.

The distinction between planned and performed work survived actual use. I changed the first planned squat from 62.5 to 65 kg, selected RPE 7.5 and logged that set. The other five sets remained pending and the session remained active. Deleting set 2 and using the actual Undo delete action restored its original record and values. I retained the full workout note, then added a specific offline handoff about rack 3, safety-arm hole 9 and the still-pending second set. The final original-record comparison contains exactly these intended changes: first-set status/weight/effort, and the session note addition. It contains no missing original records. Evidence: runs `058`–`060`, `atlas-correct-auth-offline-originals.json`, and `exact-native-comparison-final-complete-post-restore.json`.

Media belongs to meaningful places in the workout. The original squat image belongs to a session, the bench setup to a Bench Press block, and the hotel carry route to a Farmers Walk set. I found these relationships in the native attachment inventory and actually downloaded the three files. With Chrome and both backends fully stopped, the replacement Chrome started offline before its first application navigation; all three original files downloaded again from the correctly initialized profile. Their original bytes were identical: 35,551, 34,982 and 37,775 bytes. Evidence: `atlas-correct-auth-online-downloads.json`, `atlas-correct-auth-cold-protocol.json`, `atlas-correct-auth-offline-originals.json`, and the `atlas-correct-auth-*-offline.json` download receipts.

The new-work exercise was a complete session, not a token marker. After restoring the actual native backup into an empty backend and fresh browser, I created **Lower A — 12/08 controlled return**, based on Monday — Lower A, for 45 minutes. I recorded all ten sets: squat 3 × 62.5 kg × 5; Romanian deadlift 3 × 52.5 kg × 8; rear lunges 2 × 12 kg per hand × 8; calf raises 2 × 12 kg per hand × 12. Each had its actual RPE. I wrote a full five-paragraph training note, attached and downloaded the original squat image, and finished the workout. The native history showed 10 sets and the completed session. Whole-browser/backend shutdown and reopening preserved the completed status, all values, the full note and its media. Evidence: runs `066`–`075`, `whole-new-work-closure.json`, and `screenshots/atlas-new-work-after-whole-restart.*`.

The final recovered archive was restored into a further empty backend with a fresh browser. The final UI again exposed the original unfinished plan, the completed new session and its full note; the new session's original attachment downloaded as 35,551 bytes. A further actual native export allowed direct comparison of the full restored business values. All 125 records, the original draft fields/entries/units and all four media entries matched the archive that was restored. The new note matched the exact written string, including blank lines. Evidence: runs `086`–`088`, `final-complete-native-chain.json`, `final-native-roundtrip-full-business.json` and `final-native-roundtrip-summary.json`.

## Concrete gaps that hold it below world-class

### 1. Interrupted restore looks further along than the usable local result

This is the most consequential observed gap. In run `063`, the native restore UI displayed **Processing 100%**, **Queued**, verified chunks complete, and **0/3 restored attachments**. The Workouts navigation remained usable and accepted my click. I navigated away after 1.3 seconds, while the operation had not reported completion. The first new-work form then had no Based on options. Cancel and reload exposed the plans; I completed the ten-set session and later exported all 125 records and four attachments. That first final archive lacked the original plan-form draft.

The exact first state and the missing-draft export are retained. This was an interrupted collection sequence; the observed product behavior under that sequence still affects the recovery score. The 100% indicator coexists with unfinished stages, and returning to the restore page after a whole restart showed the generic file selector without a persistent unfinished-restore notice. A user can resume ordinary work and produce a new full backup without the pending draft having reached that browser.

The native recovery worked. I selected the same original archive, pressed **Confirm or resume restore**, and waited for **Restored 108 records and 3 attachments**. The complete pending draft returned. The subsequently created ten-set workout remained intact. The next actual export contained 125 records and the full draft; direct full-value comparison confirmed the original draft entries, fields and units. The successful control, in a separate empty backend, waited for the explicit completion message and preserved the draft immediately. These outcomes are kept alongside the first failure.

The practical improvement is to make the completion boundary unmistakable and keep an unfinished restore visible when the user returns. The recovery path already has the right capability; its state communication should make users aware that it is needed. Evidence: `screenshots/atlas-authoritative-native-export-restored-empty.*`, runs `063`–`065`, `exact-native-comparison-final-before-empty-restore.json`, `screenshots/atlas2-interrupted-restore-return-native.*`, runs `081`–`084`, `exact-native-comparison-fully-waited-restore-control.json`, and `exact-native-comparison-after-native-interruption-resume.json`.

### 2. The short enlarged-text view gives most of the first screen to chrome and the title

At 320 × 568 and true text-only 200%, the title wraps into four large lines. The bottom navigation wraps into two rows and takes roughly the bottom fifth of the viewport. The first workout fields sit below the fold. The 320-wide normal layout is usable, but it also provides little immediate set context. At desktop width the cards are clear; at this short enlarged-text size, the same hierarchy costs too much working space.

I successfully edited a set at 320 × 568 with text at 200%, saved it, then restored the original value. There was no measured horizontal page overflow. The score concerns the effort and visible working area, as shown in `screenshots/atlas-text200-320x568.jpg`, `screenshots/atlas-text200-320x568-field-edit.*` and `layout-matrix.json`. A more compact persistent navigation and title treatment would preserve enlarged readable fields while bringing the first actual set closer to the opening view.

### 3. Resuming an unfinished plan depends on remembering its creation path

The full pending plan was preserved and recoverable through **Plan & review → Plans → Open program → Add session** in week 1. Its complete long note, two exercise entries, weights, repetitions, units and rest values reappeared. The entry is a generic Add session action; it does not visibly advertise the stored draft from the program overview. For a regular user returning after a break, a direct unfinished-plan affordance would shorten a meaningful daily task. Evidence: `screenshots/atlas3-fully-waited-original-plan-draft.*` and `screenshots/atlas-final-complete-original-pending-plan.*`.

## Enlargement and offline protocol

The visual matrix covered 1440 × 900, 390 × 844, 320 × 800 and 320 × 568, each at normal size and true text-only 200%. The retained transient stylesheet doubled computed font sizes without changing the CSS viewport or DPR 1. Separate Chrome-native 200% zoom used Chrome's own appearance setting; the browser then reported a 720 CSS-pixel viewport and DPR 2 for the 1440 physical-pixel window. These are recorded separately in `layout-matrix.json`, runs `025`–`028` and `034`, and the native-zoom screenshots.

For the qualified offline Atlas run, actual navigator.onLine was false on about:blank before navigation and true after the app navigation. Those actual values are retained. The backends remained stopped, both service ports returned ECONNREFUSED, and a unique same-page no-store request with service-worker bypass failed with Failed to fetch. No JavaScript navigator property was overridden and offline state was not reset to force a preferred after-navigation value. The native app remained useful and all three original downloads completed under these conditions.

## Collection incidents excluded from product deductions

The first Atlas setup used a developer session bound to a random device ID instead of the frontend's actual native ID. Correcting that session after import discarded local draft/media state. Its empty-draft and offline-download failures remain in the evidence, but the correctly initialized independent control preserved the full original draft and downloaded all three originals offline. That initial setup contamination is not a product failure.

Several automation selectors also failed before using their observed native names; for example Undo versus Undo delete and the duplicate Finish workout controls. The native backup's Create backup action downloads immediately; a first collection attempt incorrectly waited for a server backup-list row and timed out after a download had already occurred. These incidents are documented in `FIRST-FAILURES.md`; the ratings above rely on the actual native outcomes and qualified evidence.

## Final adoption judgment

I would use this as my primary daily training log because the core working loop is clear, complete records survive closure and native migration, and originals stay attached to their useful training context. I would not call the complete experience world-class yet. Recovery state needs to be harder to misunderstand, unfinished plans need a more direct return point, and the short enlarged-text workout view needs more room for the user's actual sets.
