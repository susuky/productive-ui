# Phase 1 criterion ledger

The rubric and thresholds were declared in [phase1-preregistration.md](phase1-preregistration.md) before either UI was opened. The points below are independent product judgments against that rubric.

## Scores and gates

| Criterion | Weight | Training Atlas | Kanso |
|---|---:|---:|---:|
| Immediate orientation and daily task economy | 15 | 15 | 14 |
| Main workflow completeness and feedback | 20 | 18 | 19 |
| Durable content, interruption, offline work and fresh return | 20 | 20 | 20 |
| Native export/import content and relationship fidelity | 15 | 6 | 15 |
| Responsive use across the five required viewports | 15 | 14 | 12 |
| Exactly doubled text, numeric line heights, keyboard and reachable controls | 10 | 10 | 7 |
| Visual hierarchy, density and multilingual content | 5 | 4 | 4 |
| **Total** | **100** | **87** | **91** |

| Judgment | Training Atlas | Kanso |
|---|---|---|
| Daily adoption, threshold 80 plus gates | **No — gate fails** | **Yes** |
| World-class, threshold 93 plus gates | **No** | **No** |
| Decisive reason | Complete backup advertises a ready archive but delivers no file; the available CSV omits meaningful journal fields and identifiers. | Durable writing and native canvas work succeed. Narrow and enlarged title visibility and enlarged native toolbar discovery fall short of the world-class threshold. |

A1 is an unresolved major with no visible recovery preserving the complete work. That fails the preregistered adoption gate even though Atlas exceeds 80 points. Kanso has completable primary journeys, trustworthy reload/save behavior, and visible native scrolling/caret recovery for its localized readability problems.

## Atlas deductions

| ID | Severity | Criterion and deduction | Observation and consequence | Evidence |
|---|---|---|---|---|
| A1 | Major | Native fidelity −9 | Backup is labelled ready: 1,321 records, 0 attachments, 0.9 MiB. Clicking Download produces no native download in two private browser profiles, including real system time. A context-wide observation finds no new download page or backup file. CSV export/import succeeds, but its 11 columns do not carry session titles, notes, RPE, native IDs or pending-plan state. The complete authored journal cannot be moved through the visible backup workflow. | [Context-wide observation](../../../../evidence/v08/daily-cold-24/atlas-backup-context-wide-observation.json), [original failed download](../../../../evidence/v08/daily-cold-24/failure-120.json), [real-time repeat](../../../../evidence/v08/daily-cold-24/failure-123.json), [65-row CSV comparison](../../../../evidence/v08/daily-cold-24/atlas-final-csv-complete-field-comparison.json) |
| A2 | Moderate | Main workflow −2 | After saving a fully recorded session, its detail still says in progress. Closing the session requires More → End workout. The strongest Save action does not expose that next step. The extra decision recurs at the end of a workout. | [Saved/reloaded session](../../../../evidence/v08/daily-cold-24/atlas-continued-record-after-reload.json), [finish menu](../../../../evidence/v08/daily-cold-24/atlas-continued-finish-menu.png), [finished list](../../../../evidence/v08/daily-cold-24/atlas-continued-session-finished.png) |
| A3 | Minor | Responsive −1 | At phone widths, the long title truncates the route/weather suffix. The full title remains available in settings; viewing the contextual distinction takes another action. | [390×844 normal](../../../../evidence/v08/daily-cold-24/atlas-settled-390x844-normal.png), [settings at 2×](../../../../evidence/v08/daily-cold-24/atlas-settled-390x844-2x-dialog.png) |
| A4 | Minor | Visual hierarchy −1 | The initial phone health-update label leaves one Chinese character stranded on its last line. | [First phone reaction](first-reactions-atlas-phone.md), [original screenshot](../../../../evidence/v08/daily-cold-24/atlas-first-phone-390.png) |

No deductions are assigned for the missing distance in the initial time-only running entry: the browser visibly focuses the required field and shows native validation. Supplying a distance completes the same saved entry. No deductions are assigned for locator errors, early screenshots or browser harness exits.

Atlas earns full durability credit within the operated journeys: the third strength set, the short recorded run, the full multilingual plan, and the continued entry survive reload and fresh return; offline content is retained. The complete backup failure is charged to native portability, not counted a second time as a save failure.

## Kanso deductions

| ID | Severity | Criterion and deduction | Observation and consequence | Evidence |
|---|---|---|---|---|
| K1 | Moderate | Responsive −3 | At 320×568, the complete 80-character title occupies a 59 px viewport with 119 px of text content. The surface shows two lines and no trailing-content cue. Reading the rest requires scrolling inside the title. | [Measured normal title](../../../../evidence/v08/daily-cold-24/kanso-320x568-normal-title-overflow.json), [screenshot](../../../../evidence/v08/daily-cold-24/kanso-320x568-normal-title-overflow.png) |
| K2 | Moderate | Enlarged text −2 | At 390×844 and exact 2× text, the title viewport is 178 px while its content needs 416 px. Control+End reveals the tail by scrolling 238 px. The complete value is retained, but a reader must discover the title's internal scroll area. | [Original/requested/actual and geometry](../../../../evidence/v08/daily-cold-24/kanso-title-2x-readability.json), [before](../../../../evidence/v08/daily-cold-24/kanso-title-2x-before-end.png), [caret at end](../../../../evidence/v08/daily-cold-24/kanso-title-2x-caret-end.png) |
| K3 | Moderate | Enlarged text −1 | At 1024×768 and 2× text, the native drawing toolbar exposes a 308 px scroll area for 1,100 px of tools. Several tools begin outside the visible area. Native horizontal wheel scrolling recovers them, but the clipped strip gives weak discovery cues. | [Measured scroll container](../../../../evidence/v08/daily-cold-24/kanso-native-toolbar-horizontal-gesture.json), [native wheel recovery](../../../../evidence/v08/daily-cold-24/kanso-toolbar-scroll-recovery.json), [screenshot](../../../../evidence/v08/daily-cold-24/kanso-1024x768-2x-toolbar-scroll-right.png) |
| K4 | Minor | Orientation −1 | Canvas export is in its file menu; native import is in global Settings. That separation costs a search when returning a native canvas file to the workspace. | [Canvas file menu](../../../../evidence/v08/daily-cold-24/kanso-native-file-menu-open.json), [actual Settings import](../../../../evidence/v08/daily-cold-24/kanso-native-import-through-settings.png) |
| K5 | Minor | Main workflow −1 | The visible native Undo restores the moved rectangle position and keeps IDs, text and bindings, while bound text reflows by about 10.38 native units in width and one attached arrow shifts by less than one unit. Spatial restoration is not completely identical. | [Complete Undo field differences](../../../../evidence/v08/daily-cold-24/kanso-undo-complete-differences.json), [restored screenshot](../../../../evidence/v08/daily-cold-24/kanso-visible-undo-actual-restored.png) |
| K6 | Minor | Visual hierarchy −1 | The first phone screen's small filter and overflow affordances are less prominent and less inviting to touch than the main create and navigation actions. This is a visual affordance judgment; no missed tap is claimed. | [First phone reaction](first-reactions-kanso-phone.md), [original screenshot](../../../../evidence/v08/daily-cold-24/kanso-first-phone-390.png) |

Native import earns full fidelity credit. All 11 canvas element IDs, full authored text, geometry, relationship bindings, files and exported app-state fields survive. Seven empty bound-element lists normalize from null to empty arrays. The workspace import preserves all authored fields and binary documents; explicit collision maps preserve the seeded note/link relationships. Default block representation changes and added destination references are recorded, not treated as lost content.

## Decision discipline

The score does not erase the gates. A fluent workout editor with no complete usable backup remains an adoption failure under this declared task. Conversely, a tool with localized title/toolbar friction can earn daily adoption when the complete work survives interruption and native transfer. Neither product reaches the declared 93-point world-class threshold.
