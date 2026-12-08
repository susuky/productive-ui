# Training Atlas — sealed independent product verdict

Sealed: 2026-12-08. Reviewer: actual-cold-313. Durable task: 55a3ed2669ac472d9e5bbb4937e3203a. Candidate and complete original input came only from `docs/reviews/v08/actual-integration-312/REVIEWER-START.md`. No previous verdicts or implementation reports informed this review. The candidate source and built UI were copied into reviewer-owned directories and never modified.

## Decision

**7.91/10. Not at the world-class bar. I would not adopt this frozen build as my sole daily training app.** Its core logging and data portability are convincing. I successfully continued original work, edited a real planned weight and a full long note, completed a new six-set workout, downloaded original images, and moved the entire workspace through two empty environments. Mobile overflow menus and enlarged editing remain recurring problems on ordinary paths. I would be comfortable using the desktop logger; the complete daily product needs another UI pass before I would rely on it on a phone.

A novice without design training can identify Continue workout, choose exercises, enter weights and reps, and finish a session. That novice should not have to discover horizontal overflow to read an action menu, infer which of several pencil/chat/plan icons exposes a desired action, or reason about a newly downloaded backup next to an older Download row. The layout currently asks for too much interpretation at narrow widths.

## Sealed scores

The original rubric was saved before any UI navigation. World-class acceptance is weighted >=9.0, every dimension >=8.5, and no critical daily-work, data or access failure. Daily adoption is weighted >=8.0 with no unresolved data-loss or core-task blocker.

| Dimension | Weight | Final score | Reason |
|---|---:|---:|---|
| Visual clarity and composition | 20% | 8.0 | Cohesive dark surface, restrained cyan, readable desktop hierarchy. Hero height and uneven narrow-screen grouping reduce useful content density. |
| Task comprehension and novice autonomy | 20% | 7.3 | Continue and routine logging are understandable. Icon-heavy secondary actions, Log/Workouts naming variation, overflow menus, and backup-list feedback create avoidable discovery work. |
| Daily work and interaction | 25% | 8.0 | Actual keyboard editing, touch saving, long-note reading and a full new workout succeeded. More actions and expanded set editors make small-screen interaction cumbersome. |
| Durability and portability | 25% | 9.0 | All original and new business values, the complete unfinished draft and three original media files survived the actual download/restore chain. Whole-process cold transport-blocked reading also worked. The native online-state anomaly remains explicitly recorded. |
| Accessibility and responsive execution | 10% | 6.0 | Clear cyan focus at desktop and normal 390. Narrow overflow, displaced keyboard focus, enlarged controls near fixed navigation, and severely constrained native-zoom layouts fail a polished universal-use standard. |
| **Weighted** | **100%** | **7.91** | **Below both predeclared acceptance thresholds.** |

These scores are sealed. They do not replace or revise the separately sealed first impressions: desktop **8.4**, 390 **8.0**, 320×568 **7.6**, overall **8.0**. The initial judgment was composed and credible, with an obvious Continue action, but not yet a 9/10 product.

## What most needs attention

### 1. Keep the action menu inside the phone viewport

The workout More actions menu creates a document width of **465 px in a 320 px viewport** and **535 px in a 390 px viewport**. Labels such as Save as template and Copy this workout run beyond the right edge. This remained visible after the saved notification had disappeared; `18-menu-no-toast-320.png` preserves that state. The user has to horizontally pan an otherwise vertically structured training screen to inspect ordinary actions.

Pressing Tab after opening the menu moved focus to View plan outside the menu. The cyan focus ring itself was visible, but the interaction did not keep keyboard attention with the opened choices. `17-paint-measurements.json` contains the actual focus targets and geometry at all three widths.

This is the highest-return correction: use a viewport-contained menu or small-screen sheet, keep its primary action labels fully painted, and make keyboard entry follow the opened content. It would improve daily use more than another decorative dashboard element.

### 2. Design the enlarged editor around usable space

Normal desktop and 390 inputs showed a clear 2 px cyan outline. At 320, the first focused field was covered by the saved notification in the captured first state. Fixed-root text200 produced a field centered under other content at 390 and under the fixed navigation at 320. These first failures remain saved. Root+text/spacing200 recovered a visible input center at 390 and 320, so this is not described as a permanent inability to focus every enlarged input.

The text-only condition kept the root at 16 px and doubled body text from 15 to 30 px and narrow inputs from 16 to 32 px. The combined condition used a 32 px root, doubled text, line height 1.5, letter spacing .12em, word spacing .16em and paragraph spacing 2em. Screenshots were taken from the actual painted page and the transient style changes were removed afterward.

Native Chrome zoom was changed through `chrome://settings/appearance` to 200%, not a CSS substitute. At outer 1440×900 the CSS viewport was 720×450 and the focused field remained clearly usable. At outer 390×844 it was 195×422; at outer 320×568 it was 160×284, with devicePixelRatio 2 and visualViewport scale 1. The 320 capture leaves very little actionable content visible. Fixed headers, navigation and expanded field structure need a more space-efficient narrow layout.

### 3. Make backup feedback point to the file just created

Create backup immediately downloads a current native file. The adjacent historical Download row can still show an older backup. My first post-create choice clicked that row and obtained a smaller 206,637-byte archive. I preserved it as `downloads/atlas-export-1.atlas`. I then registered the native browser download before clicking Create backup and received the correct current 209,636-byte file. Later, the new-work backup downloaded 117 records while the old row still described 108 records.

No original information was lost in the correct current export. The UX issue is that a novice can reasonably read the visible Download row as the next step for the just-created backup. A single unambiguous result row with the current file's record count and timestamp would make this flow easier to trust.

### 4. Spend vertical space on the next training action

The first desktop impression is clean, but the top composition consumes a large amount of the available height. At 390 the exercise-progress grouping becomes an awkward 2+1 arrangement; at 320 only one recent-log row fits above the fixed navigation. The interface could expose more useful work by tightening the hero and using one consistent meaning for Workouts/Log. The strongest visual element is the clear primary action; preserve that clarity while reducing scaffolding around it.

## Actual work performed

The complete native original contains **108 records**: 12 exercises, 6 sessions, 19 blocks, 57 sets, 3 plans, 3 plan versions, 1 training block, 1 preference record, 3 media assets and 3 media links. Its header also contains one full unfinished plan draft. All original records and relationships remained in the workspace.

I opened `Lower A — leave this plan unfinished`, read its complete long workout note including the end, and appended one follow-up sentence. I edited the second planned squat set from **60 to 61 kg** using keyboard input, verified the value after reload, then used native CDP touch events on the real Save changes control. The session remained unfinished at **0/6 recorded**. Original note text stayed intact. The only intended original business changes were that weight and the appended note:

> 313 follow-up: rack 3 is available; confirm the safety-arm hole before the next session.

After restoring the first actual export into an empty account/database/profile, I created and completed `313 — evening bench and row`, dated **2026-12-09**, duration **32 minutes**. It has two linked blocks and six completed sets:

| Exercise | Set 1 | Set 2 | Set 3 |
|---|---|---|---|
| Bench Press, total kg | 45 × 8, RPE 7 | 45 × 8, RPE 8 | 42.5 × 10, RPE 8 |
| Dumbbell Incline Row, kg per hand | 20 × 10, RPE 7 | 20 × 10, RPE 8 | 18 × 12, RPE 8 |

I entered a complete four-paragraph workout note describing the session, bench and row observations, and next-session plan, clicked Finish workout, saw Workout completed, reloaded and confirmed Logged plus the exact values. The resulting native file contains **117 records**. The new session has status completed and durationSeconds 1920; all six sets have status completed. The original unfinished session and draft remain unfinished.

## Whole Chrome and server cold restart

I closed the entire owned Chrome process and owned server, verified their PIDs were gone and their ports refused connection, then restarted both using the same isolated profile and state. Offline was configured while the sole page was still `about:blank`, before the first app navigation.

| Observation | First cold run | Explicit CDP retry |
|---|---|---|
| Actual navigator.onLine before app navigation | false | false |
| Cached app navigation | succeeded | succeeded |
| Actual navigator.onLine after app navigation | true | true |
| No-store request with service-worker bypass | TypeError: Failed to fetch | TypeError: Failed to fetch |
| Original planned value | 61 kg | 61 kg |

The first run used Playwright's context offline setting. The second whole-process run used native CDP Network emulation and overrideNetworkState before navigation. The page did not have an own `onLine` property; the navigator getter remained native. I did not replace it with JavaScript. The post-navigation online flag anomaly is retained as an unresolved observation of this Chrome/harness environment, rather than reported as false.

With transport blocked, I read the complete edited original note and downloaded all three original images through their real Download original controls. Their completed native downloads opened in Chrome at **1200×800**, and direct byte comparison matched the online originals. This establishes cached daily reading and original-file retrieval under the observed network failure, with the exact online flags available for inspection.

## Native files and two genuinely empty restores

Both destination databases were inspected before login/import: all tables, including users, auth sessions and every data table, had zero rows. Both owned profiles started with only about:blank and no cookies. Login used each isolated app's real generated form. The source native files were selected through the real restore file chooser.

| Stage | Actual file | Browser completion | Result |
|---|---|---|---|
| Current original work export | `downloads/atlas-export-1-current.atlas` | failure null; 209,636 bytes | 108 records, 3 media, 1 draft |
| Empty environment 1 restore | actual export 1 above | All restore steps complete · 100% | 108/108 records, 3/3 originals, 1/1 draft |
| New completed work export | `downloads/atlas-export-2-newwork.atlas` | failure null; 216,225 bytes | 117 records, including the complete new session |
| Empty environment 2 restore | actual export 2 above | All restore steps complete · 100% | 117/117 records, 3/3 originals, 1/1 draft |
| Restored environment export | `downloads/atlas-export-3-restored.atlas` | failure null; 216,225 bytes | Full semantic comparison to export 2 is equal |

The files were opened and parsed in their native binary/NDJSON format. Existing native identifiers were read; no new hash, checksum or fingerprint mechanism was introduced. Comparisons deeply checked id, kind, data and deletedAt. Ownership, revision and time envelope changes are listed separately. Draft comparison changes only the owner namespace to a neutral owner token and otherwise compares every value.

`50-newwork-vs-second-restore.json` reports 117→117 records, no missing or added records, no business differences, no draft differences, and all three media byte arrays equal. `50-original-vs-final.json` independently reports all original records present, exactly the two intended original changes, the nine expected new records, unchanged draft content, and equal original media bytes. Envelope changes affect 117 records and are retained separately in the same report.

From the second restored UI I again downloaded each original and opened the actual downloaded files. Bench: **34,982 bytes**; squat: **35,551 bytes**; hotel carry route: **37,775 bytes**. Each download completed, each image opened at 1200×800, and direct byte equality to the earlier downloaded original was true. Complete receipts are in `49-restored-original-downloads.json`.

## First failures and recoveries retained

Product findings above are supported by screenshots and actual state. Several automation mistakes are also retained and are not scored as product failures: the initial absolute cwd was rejected and replaced with a relative cwd; the native archive was first attempted as plain JSON before reading its native framing; direct notes/media selectors targeted controls hidden in overflow menus; visible Save and Add workout text differed from accessible names Save changes and Add workout log; a later Save wait occurred after logging had already saved automatically; the note selector initially matched set notes as well as the workout note. Recovery used the visible UI's controls and exact accessible names. All completed work was subsequently verified by actual native values.

The first enlarged focus occlusions, the first stale-row download and both actual online-flag results remain in evidence. No failed screenshot or score was replaced with a cleaner later state.

## Cleanup and scope

All five owned Chrome lifetimes and five owned server lifetimes are stopped. Chrome exits were 0. Four server lifetimes exited 0; the first restarted server was terminated with exit -9 and is recorded as such. Every resource process's captured output was reread to the end with has_more false. `51-owned-process-exits.json` records start observations, final statuses, exit codes and complete output. `51-final-cleanup.json` confirms all ten recorded PIDs absent and ports 26260, 26261, 26262, 26270, 26271 and 26272 refusing connections.

Formal repositories and formal services were untouched. No deployment, formal build/cache writes, provider login, search-provider browsing, shared19544 access or forbidden broad scripts were used. The full source/state/evidence remains in the reviewer's assigned directories. The companion evidence index lists every saved artifact and the primary screenshots.
