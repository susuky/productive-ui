# Training Atlas — independent cold review 161

**Phase 1 sealed verdict: 86/100. Strong everyday use at normal text sizes; the sustained world-class gate fails.**

The strongest part of this product is the training record itself: actual sets, long notes, repeated sessions, date retrieval, plan navigation, offline work, and complete ownership all held together during a substantial native workload. The principal weakness is enlarged-text layout. The same otherwise useful controls lose their composition and, in the Reuse menu, much of their readable content when text doubles.

First-sight visual craft earns **14/15**. The restrained sage background, dark navigation, clear primary action and orderly populated training rows form an excellent initial impression. The complete experience does not sustain that level across all required display conditions. The score and gates below apply the [preregistered rubric](preregistration.md), sealed before first UI contact.

## Review identity and scope

- Reviewer: atlas-cold-161; task 4c725c7e89544a3c95570b085624a23f.
- Frozen frontend: /home/nvidia/ping/productive-ui/.artifacts/release-integration-157/dist-integrated-actual.
- Product source remained unchanged. This review used the supplied runtime launcher and clean, owned databases, media directories and Chrome profiles.
- Ports used: 24336, 24338 and 24339. Shared port 19544 was untouched.
- No productive-ui skill, implementation source, README, previous review, builder report, prior score, or neighboring review contents were read. No desired score was supplied.
- Native controls authored all product data. Browser inspection and screenshots supplied evidence; exported files supplied complete raw comparisons.
- Phase 2 has not begun. This report, its deductions, and its verdict are sealed as Phase 1.

The fictional workload represents an ordinary lifter returning from travel. It contains six completed sessions over three weeks, two distinct attachments, sustained technique notes, and six planned sessions across two future weeks. Historical gaps remain unlogged days; the review did not manufacture workouts for those gaps.

## Score and fixed gates

| Dimension | Maximum | Deduction | Earned |
|---|---:|---:|---:|
| First-contact visual craft and orientation | 15 | 1 | **14** |
| Daily session recording and editing | 25 | 1.5 | **23.5** |
| Finding history and planning | 15 | 2.5 | **12.5** |
| Persistence, offline continuity and ownership | 25 | 0 | **25** |
| Responsive and enlarged-text use | 15 | 8 | **7** |
| Sustained coherence and everyday adoption | 5 | 1 | **4** |
| **Total** | **100** | **14** | **86** |

The fixed world-class threshold is 92, with visual craft at least 13.5/15, persistence at least 23.75/25, every dimension at least 80% of its maximum, no critical failure, and no blocked ordinary journey. The total is six points below that threshold; responsive/enlarged-text use is 7/15, below its 12-point gate. Those two conditions independently fail the sustained world-class verdict.

The numerical strong-adoption threshold is 84, with no critical failure and a reliable route through the ordinary tasks. The normal-text desktop and mobile workload met that route. Users relying on doubled text face material reading and selection friction in navigation and secondary actions. No critical data loss or major blocked core journey was observed.

### Every scored deduction

| ID | Finding and ordinary consequence | Severity | Dimension | Points |
|---|---|---|---|---:|
| F01 | The mobile first-use screen places Devices and Coach on a dedicated row before the workout heading and primary action. Secondary setup actions consume scarce first-screen height ahead of the task that gives the empty state its purpose. The Start workout action remains reachable. | Minor | First contact | −1 |
| F02 | Replacing the middle squat set's weight with actual keyboard typing produced 77.5; one native Undo returned 7 rather than the original 75. Redo returned 77.5. A quick correction therefore requires attention to the intermediate numeric value. Long-note Undo/Redo did restore the complete original and changed strings. | Minor | Daily editing | −1.5 |
| F03 | Searching the natural exact phrase “Chest-supported dumbbell row” returned no matching exercise. Creating a custom entry then produced the displayed normalized name “Chest Supported Dumbbell Row.” This interrupted a common movement lookup and introduced avoidable naming uncertainty. | Minor | Finding/planning | −1.5 |
| F04 | Workout-history summaries list movements in an order that differs from the authored routine. November 24 begins with Romanian Deadlift in the summary but Barbell Squat in the actual session; December 1 begins with the split squat in the summary but Barbell Squat in the session. The underlying block positions and complete backup order are preserved. The inconsistency costs recognition when scanning repeated workouts. | Minor | Finding/planning | −1 |
| F05 | At mobile 2× text, Reuse opens partly outside the left edge. A newly mounted 390×480 menu has x = −143.28125, width 352, right edge 208.71875; its Copy this workout button begins at x = −130.28125. The beginning of multiple labels is invisible. At desktop 2×, Workout images and videos also extends beyond the menu's right boundary. This is material reading/selection friction, not a demonstrated total loss of the click target. | Moderate | Responsive | −4 |
| F06 | At 1440×960 with 2× text, the first-use date and hero title collide, and Coach overlaps Bring your history. At 320×568 the same hero causes a 352px document width in a 320px viewport. These instances share one insufficiently flexible empty-state composition. | Moderate | Responsive | −2 |
| F07 | Doubled mobile navigation fragments labels into pieces such as Worko/uts, Healt/h and, at 320px, Today and More as well. The labels remain present but cease to scan as stable words. | Minor | Responsive | −1 |
| F08 | The plan calendar spends multiple mobile rows on the page title, tabs, month controls, This month, status and scheduling action. At 390×480 normal text, the first scheduled session is below the initial viewport; at 2×, the viewport is almost entirely navigation. Ordinary scrolling works, but the layout makes every calendar visit unnecessarily expensive. | Minor | Responsive | −1 |
| F09 | English mode retains Chinese primary creation labels, exercise equipment/muscle labels, settings text and the global offline status. In particular, the workout/program creation actions use 建立 / 建立課表. Familiarity helps a bilingual reviewer, while the product's chosen interface language remains inconsistent. | Minor | Sustained coherence | −1 |

Related instances are retained without duplicate deductions. No score was added or removed to reach a target.

## First contact and populated visual craft

The empty desktop view makes the primary action unambiguous. The oversized date supplies a clear temporal anchor and the main heading leads directly to Start workout. The palette is distinctive without reducing ordinary reading contrast. The mobile version keeps the main action wide and easy to find. F01 concerns the order and height of the secondary setup row, not discovery of the main action.

The populated record is stronger than the empty screen. A clear session date and name lead into simple exercise sections. Weight, repetitions and RPE line up, and completed sets remain directly inspectable. At 390×844 normal text, the first three squat sets, rest/reuse controls and the beginning of the next exercise are visible. At 320×568 normal text, the three main set values remain legible. This is useful density for recording at the gym.

![Normal mobile workout detail](../../../../evidence/v08/atlas-cold-161/screenshots/populated-workout-390x844-1x.jpg)

Long notes get a substantial editor with an explicit Save action and a separate Settings action. The editor supports paragraphs, punctuation and Traditional Chinese text. It retains a practical writing area at desktop 2× and remains operable on the short mobile viewport. The short 2× version stacks its footer actions and reduces context, but Save stayed visible and reachable. A populated plan was actually saved at 390×480 with doubled text.

The problematic Reuse menu is especially consequential because it contains copy, template, media, plan and rest actions. The first impression suggests those are ordinary product capabilities. The enlarged mobile presentation obscures the beginning of their names.

![Freshly mounted Reuse menu, 390×480, actual doubled text](../../../../evidence/v08/atlas-cold-161/screenshots/reuse-menu-fresh-mounted-390x480-2x.jpg)

Visual evidence for the deductions is indexed in [evidence-index.md](evidence-index.md). Every image used to support a visual statement was opened through the native image tool. Captured but unviewed screenshots are preserved without being treated as visual evidence.

## Native workload and concrete outcomes

### Authored history

Every session contains eight recorded actual sets and a sustained note. All numbers below are kilogram loads; the split squat and supported dumbbell row explicitly use per-hand weight mode.

| Date | Session | Actual work entered |
|---|---|---|
| 2026-11-17 | Lower A — controlled return after travel | Squat 70/72.5/72.5 × 5; Romanian deadlift 55/55/57.5 × 8; long-name split squat 16/16 × 10 |
| 2026-11-19 | Upper A — paused bench and steady pulls | Paused bench 47.5/50/50 × 6; supported row 30/30/32 × 10; overhead press 25/25 × 8 |
| 2026-11-24 | Lower A — longer warm-up, patient first rep | Squat 75/75/77.5 × 5, then middle-set correction to 77.5; Romanian deadlift 60/60/60 × 8; split squat 18/18 × 10 |
| 2026-11-26 | Upper A — keep the pause honest | Paused bench 50/52.5/52.5 × 6; supported row 32/34/34 × 10; overhead press 27.5/27.5 × 8 |
| 2026-12-01 | Lower A — single-leg stability and a clean finish | Squat 77.5/80/80 × 5; Romanian deadlift 62.5/62.5/65 × 8; split squat 20/20 × 10 |
| 2026-12-03 | Upper A — last full session before next week's reset | Paused bench 52.5/55/55 × 6; supported row 34/36/36 × 10; overhead press 27.5/30 × 8; offline review later corrected the final press set to 7 reps |

The long exercise name is “Rear-foot-elevated split squat — controlled three-second lowering.” The native exercise library mapped the intended back squat to Barbell Squat and the paused barbell bench press to Paused Bench Press. Custom creation handled the long split-squat entry, supported row and overhead press as encountered in the native picker.

Repeated-session creation used the product's Copy this workout action. It copied prior values as pending sets, allowing each new workout's actual loads and repetitions to be recorded separately. Each copy received its own native date and meaningful name. No session or set data was injected into storage.

### Plans and history retrieval

The program “December reset — three sessions around a Friday train” covers December 7–20. Week 1 contains lower body on December 7, upper body on December 9 and a compact travel session on December 11. Week 2 repeats the rhythm on December 14, 16 and 18. The plan includes six sessions, eighteen movement prescriptions, per-session rest targets, and contextual notes. The travel plan uses Goblet Squat, Push Ups and Dumbbell Row with realistic limited-equipment context.

The lower plan's complete draft was closed with the native Close control and reopened with Add session. Every inspected input, select and textarea value was equal before and after, including hidden exercise references, target sets, loads, reps, side fields, rest and notes. Saving from the 390×480 2× interface completed successfully. Week 1, Week 2 and the Calendar view exposed the scheduled dates and the relationship between each session and the program.

The November 24 workout was found through Previous month and the native November 24 calendar date, then opened from the filtered history. A final native comparison opened December 1 and expanded “View 3 previous sets 2026-11-24.” The screen displayed the earlier squat work as 75/77.5/77.5 × 5 and current work as 77.5/80/80 × 5. This makes progression review practical without leaving the exercise section.

![Native following-week comparison](../../../../evidence/v08/atlas-cold-161/screenshots/following-week-native-comparison-expanded.jpg)

### Editing, pending values and explicit saving

The November 17 note was edited using actual keyboard movement and selection. A selected occurrence of “five” became “seven”; Ctrl+Z restored the original complete note and Ctrl+Shift+Z restored the edited complete note. Native Save committed it. A later navigation and reopening verified exact equality with the intended edited string.

The middle squat set on November 24 was edited by keyboard from 75 to 77.5. The raw sequence was:

| Stage | Visible weight |
|---|---|
| Before typing | 75 |
| After typing | 77.5 |
| One Ctrl+Z | 7 |
| Ctrl+Shift+Z | 77.5 |
| After blur | 77.5 |
| Reload before explicit commit | 77.5, with Save pending |
| After native Save changes and another reload | 77.5 |

This distinguishes a preserved draft from a committed record. The pending value survived reload and the interface still offered Save. The subsequent native save produced the intended actual set. F02 records the observed numeric undo behavior rather than inferring its implementation cause.

The complete backup includes that corrected value. The attached note, actual sets and exercise relation therefore agree across visible UI, reload and native export.

## Responsive and actual typography coverage

Seven authoritative surfaces were examined at four viewport sizes, each at normal and actual doubled text: **56 cells**.

| Surface | 1440×960 | 390×844 | 320×568 | 390×480 |
|---|---|---|---|---|
| Fresh empty state | 1× / 2× | 1× / 2× | 1× / 2× | 1× / 2× |
| New workout form | 1× / 2× | 1× / 2× | 1× / 2× | 1× / 2× |
| Filled plan-session form | 1× / 2× | 1× / 2× | 1× / 2× | 1× / 2× |
| Populated workout | 1× / 2× | 1× / 2× | 1× / 2× | 1× / 2× |
| Populated plan calendar | 1× / 2× | 1× / 2× | 1× / 2× | 1× / 2× |
| Reuse menu | 1× / 2× | 1× / 2× | 1× / 2× | 1× / 2× |
| Sustained-note editor | 1× / 2× | 1× / 2× | 1× / 2× | 1× / 2× |

The method captured original computed descendant font sizes and line heights, then used a stable stylesheet in the document head. Numeric pixel line heights and font sizes were multiplied by two; root font remained 16px and root zoom remained 1. Native nonnumeric line heights were recorded explicitly. Fresh snapshots accounted for newly mounted controls. No MutationObserver loop was used.

The final audit compared original and actual numeric typography values in the saved measurements. It found no numeric mismatch in those recorded element pairs. Each authoritative 2× matrix cell recorded zero visible untagged elements. The newly mounted short-screen Reuse menu was separately reopened and remeasured after scaling, reproducing the off-left placement.

The first empty-state run included one image where a later remount invalidated full-page 2× coverage. All original evidence remains. A fresh empty account supplied the complete stable replacement matrix used for the conclusions; the invalid run did not silently become a passing result.

The plan editor and note editor required vertical scrolling on short screens but retained functioning save routes. The plan-save screenshot also captures a clipped upper edge of its title after scrolling; Save itself was visible and successfully operated. This boundary observation has no extra deduction beyond the recorded responsive findings.

## Persistence, complete exports and fresh restores

### Exact original dataset

The current online complete archive contains **98 records**:

| Native kind | Count |
|---|---:|
| exercises | 9 |
| sessions | 6 |
| blocks | 18 |
| sets | 48 |
| plans | 6 |
| plan_versions | 6 |
| training_blocks | 1 |
| media_assets | 2 |
| media_links | 2 |

The original archive, its full header, every record envelope and every data object are retained. The comparisons include IDs, user/owner fields, revision, createdAt, updatedAt, deletedAt, array positions, native relationships, names, notes, side/weight modes, plan versions and media references. Nothing was normalized away to obtain equality.

The two original synthetic media files are lower-technique.png, **12,834 bytes**, attached to November 24, and upper-tempo.jpg, **17,346 bytes**, attached to November 26. The native complete archive contains the original PNG and JPEG bytes. Direct byte-array comparisons were equal for both originals and both full restore paths. Thumbnail WebP previews did not replace the originals in the backup.

### Online complete round trip

The online archive was selected through Restore from complete backup in an independently empty account/runtime. Its native preview reported 98 records and 2 attachments; Confirm or resume restore completed. The restored native history contained all six sessions, and reopening November 24 showed the corrected 77.5 middle squat set.

A fresh native archive from the restored account was compared recursively with the original:

- **99 record-stream differences:** one header ownerId and 98 record userId values changed to the destination account.
- **No other record-stream differences:** original record IDs, order, revision, timestamps, relationships and data values were retained.
- **9 bundle-header differences:** checksum; createdAt; entries/0/chunks/0/sha256; entries/0/sha256; id; ownerId; parent/checksum; parent/id; snapshotRevision.
- Both full media byte arrays remained equal to their originals.

Those native checksum fields are existing product metadata, preserved and compared as ordinary fields. The review introduced no checksum or fingerprint mechanism. Full before/after values and paths are in the linked raw-difference files, including every envelope field.

### Whole-browser offline continuity

The offline test closed both complete owned Chrome instances and both serving runtimes. Before the next browser launch, no owned Chrome process remained and connections to 24336/24338 failed. A new Chrome used the same main profile, started at about:blank with navigator.onLine false, and navigated to the product for the first time in that browser process while offline.

The product opened successfully. Its Today view showed the planned lower session, six-day/48-set training history and exercise progress. The review then used native Workouts navigation, opened December 3, corrected the last overhead-press set from 8 to 7 reps, and appended a train-ride review paragraph explaining the correction.

Native Save changes and note Save were used. After reload, the last set remained 7 reps and the full note exactly matched the intended new string. The global state showed two offline pending changes. No serving runtime had been restarted for those operations.

Create backup, while still offline, produced a complete native .atlas download with all 98 records and both original attachments. Relative to the online record stream, it had exactly six changed paths: the note, that session's revision and updatedAt, the set's reps, and that set's revision and updatedAt.

A separate empty runtime/account then restored that offline archive through the native complete-backup controls. Reopening the workout showed 7 reps and the exact train-ride note. Re-exporting produced:

- **99 record-stream differences from the offline source:** one ownerId plus 98 userId values.
- **No other record-stream differences.**
- **10 complete bundle-header differences:** checksum; createdAt; the two records-entry sha256 fields; id; mode; newBytes; ownerId; parent; snapshotRevision.
- Both original attachment byte arrays remained equal.

The offline path therefore carries the unsynced user edits and complete original media into a fresh account.

### CSV transfer and its explicit scope

The offered Strength Level CSV exported 48 rows. The UI listed field differences, including exercise aliases/settings, workout names and notes, time zones, set side and RPE/RIR scale. The complete-backup section remained a separate native route.

The CSV was imported into another empty runtime/account. Native preview reported 48 valid rows, 6 days, 6 exercises, 48 sets to add and zero sets to review. Confirmation added 48 sets. Re-exporting generated **the exact same 2,658 bytes** and zero parsed-row differences.

The CSV-restored product contains 78 training records: 6 exercises, 6 sessions, 18 blocks and 48 sets. Its complete archive also contains one import batch and 48 import-row metadata lines, giving 128 JSONL lines including the header. Names, long notes, plans, attachments and original record identities are absent or replaced as explicitly represented in the CSV transfer. The complete original-to-CSV raw comparison preserves **1,999 record-stream differences and 16 bundle-header differences**.

The full-backup contract passed. The explicitly labeled CSV format transferred every exported set row exactly. The declared CSV field loss is preserved as an ownership fact and is not described as a full-history round trip.

## Preserved observations with no additional deduction

- The native workout copy flow was reliable after discovering its completed-session label, Reuse. It produced pending sets that were individually recorded, retaining distinct dates and names.
- Media displayed Pending sync shortly after attachment; later the global state became Synced. Complete archives and both restore paths contained the original bytes and native links.
- The first download after Create backup selected an older ready archive while the new archive was visibly Queued. That 58-record artifact is retained as online-complete.atlas. The authoritative current original is online-complete-current.atlas with 98 records, obtained after the native backup list refreshed. The screenshot shows the queued state, so this was a selection-timing error, not a silent claim that a new backup had finished.
- The long plan title and long custom movement remained readable at normal sizes. The populated native forms preserved exact pending values.
- The numeric Undo intermediate value is fully retained even though Redo and explicit Save produced the intended record.
- The history-summary movement-order mismatch is a presentation inconsistency. Complete backup block positions and native exercise order remained unchanged.
- Short enlarged forms trade context for large text but kept an actual reachable save route. Their boundary screenshots are retained.
- Three historically unlogged weekly slots are represented by calendar gaps. No native Skip action was exercised for those past gaps.

## Harness and evidence fidelity

Seven managed-driver exceptions are retained in full. They concern a selector that included hidden one-rep-max inputs, a Save control that disappeared after auto state changes, the completed-session action label, a default text input without a literal type=text attribute, different searchbox names in two pickers, week-two day values being 1–7 rather than 8–14, and an evidence-audit schema key. Each was resolved by inspecting the same current state; successful mutations were not replayed.

Two additional inspection corrections remain visible in the artifacts. The first binary-bundle parsing attempt did not account for per-entry framing; its incomplete extraction files remain, and correctly framed extraction files are separately named. A first CSV summary confused non-header JSONL lines with record count; the correction explicitly records 78 records plus one batch and 48 import rows. Neither mistake changed product data or the score.

Connector pauses and timeouts were observed against the same managed process. The CSV complete-export request was retried with its same stable request ID only after reading the process showed that no input had arrived. No unknown mutation was restarted under a new identity.

There are **124 preserved screenshots**. The explicit native-image viewing ledger identifies **82 images used for claims**, with a maximum input of **117,374 bytes**, all below 1 MiB. The full typography audit, raw DOM captures, native downloads, original fixtures, original runtime data, complete differences and all driver requests/results remain in the review-owned evidence directory.

All owned Chrome instances and servers were closed. Owned profiles and disposable runtime directories were removed after preserving native data. Final connection checks for 24336, 24338 and 24339 failed as expected; no owned Chrome command remained. The final recorded filesystem usage was **71.735225%**, below the 80% limit. The managed driver is drained separately in the final completion record.

## Changes that would most improve the everyday experience

1. Keep Reuse inside the viewport after the anchor wraps to a different row. Make every label wrap within the menu and keep its scrollable region above bottom navigation. The acceptance condition is a freshly opened 2× menu with every label readable at 390×480 and 320×568.
2. Recompose the empty-state date/title grid at enlarged text. Date, title and secondary setup actions should occupy independent space with no horizontal overflow. A 320px viewport should retain a 320px document width.
3. Give mobile navigation a layout that preserves whole words. Enlarged labels should remain recognizable without splitting ordinary names into fragments.
4. Compact the mobile plan-calendar controls. The scheduled work should arrive earlier in the viewport; secondary tabs and current-month shortcuts should not each consume an entire row.
5. Make common exercise search tolerant of ordinary punctuation variants, and use routine position consistently in history summaries.
6. Keep English creation and state labels English throughout the observed flow. Clarify numeric Undo grouping if it can return an intermediate weight during a quick correction.

These changes target observed friction while preserving the core record, complete backup and offline behavior that already performed well.

## Sealed conclusion

**Daily adoption:** strong for the demonstrated normal-text desktop and mobile workload.  
**First-sight craft:** excellent, 14/15, with a small mobile priority/height deduction.  
**Sustained world-class experience:** **No** — 86/100 and a failed responsive dimension gate.  
**Data ownership and offline continuity:** complete native archive paths passed, including the full original attachment bytes and fresh restoration of offline edits.

The preregistration, every deduction, all raw differences and the Phase 1 verdict are retained together. No Phase 2 material was used to reach this conclusion.
