# Atlas cold review 87 — Phase 1

**FROZEN: 93/100.** This score was fixed before reading the Productive UI skill, prior reviews, competitor material or implementation source. The scoring weights and acceptance conditions were written in [preregistered-protocol.md](preregistered-protocol.md) before opening the submitted interface.

## Direct verdicts

| Question | Answer |
| --- | --- |
| First-impression visual quality | **Excellent.** The untouched desktop and phone screens have clear hierarchy, restrained color, a strong primary action and coherent spacing. |
| Would I use it daily? | **Yes.** Training entry, long-note editing, recovery, native restore and offline return all worked through the visible UI. |
| World-class? | **No.** The fixed threshold is 95/100. Two visible finishing defects remain: a mobile empty-state label becomes a vertical column, and the desktop native RPE selector is clipped at true 2× font. |
| Can a person without design training succeed with the delivered result? | **Yes for the tested work.** The review completed new training entry, multilingual editing, restore, export and offline saving through visible controls, without choosing implementation or design details. |

The initial view is polished. The most persuasive strength is the working long-form and data-continuity experience: the note editor preserves useful space on a short phone, native Undo/Redo is exact, and an entire browser restart offline preserves usable records.

## Score

| Fixed dimension | Awarded | Maximum | Deduction |
| --- | ---: | ---: | --- |
| Visual craft and reading comfort | 17 | 20 | V1: the mobile current-day journal empty entry wraps vertically |
| Discoverability and novice task clarity | 15 | 15 | None |
| Native core-workflow execution | 25 | 25 | None |
| Responsive layout and text enlargement | 21 | 25 | R1: desktop RPE native control clipping at 2× font |
| Data continuity and offline return | 15 | 15 | None |
| **Total** | **93** | **100** | **7 points** |

Each defect is charged once. The first-impression judgment and the overall score assess different observed states: the untouched empty account is visually excellent, while the populated account exposes V1.

## Tested artifact and method

The only tested frontend was `.artifacts/atlas-evolution-85/dist-integrated-actual`. The browser observed its entry as `/assets/index-fbGpad9d.js`. It ran against two separate, empty, reviewer-owned local databases on ports 23587 and 23588, with separate new persistent browser profiles. The supplied native backup was restored through the UI. No application state, database rows or framework internals were injected.

Browser: Chromium 159.0.8154.6, Playwright 1.63.0, device scale factor 1. All enlarged-text states preserved a computed root font of 16px and browser/visual viewport scale 1. For each state, the reviewer captured every non-root element's normal computed font size, assigned its exact doubled pixel size, and checked the computed result. Native `appearance` values were preserved. All recorded size-ratio and appearance mismatch counts were zero.

Before Phase 1 freeze, the only non-UI project material read was the required harness skill, workspace/AGENTS instructions, the explicitly permitted thin runtime launcher and anonymous native input. No product skill, README, old review, competitor or implementation source was read.

## Deductions with reproduction and screenshots

### V1 — Mobile journal empty state becomes a vertical column: −3 points

**Severity: moderate. Dimension: visual craft and reading comfort.**

Reproduction:

1. Restore the supplied native backup to a fresh account. Its training and nutrition records belong to the prior day.
2. Open **今日** at 390×844 with normal fonts, while the current day has no journal entry.
3. Inspect **今日紀錄 → 記錄身體與生活**.
4. Repeat with exact 2× non-root computed font sizes.

The seven-character label renders one character per line even though its action row is 350px wide. At normal font, that short empty-state action takes **180.92px** vertically; the whole journal section takes **245.72px**. At 2× font, the action takes **337.77px** and the section **403.36px**. This pushes the useful strength and trend information down and makes an ordinary empty state look unfinished.

The same defect appeared during the first offline navigation and during the subsequent online home matrix. Creating a current-day training later fills the current-day journal, so the reproduction specifically uses the earlier prior-day-only data state.

Evidence:

- [390×844 normal home](../../../../evidence/v08/atlas-cold-87/matrix-home-390x844-1x-top.png)
- [390×844 true 2× home](../../../../evidence/v08/atlas-cold-87/matrix-home-390x844-2x-top.png)
- [Cold offline first navigation, same normal-font defect](../../../../evidence/v08/atlas-cold-87/29-cold-offline-first-navigation.png)
- [Measured home matrix](../../../../evidence/v08/atlas-cold-87/home-viewport-font-matrix.json)
- [Defect geometry](../../../../evidence/v08/atlas-cold-87/defect-home-geometry.json)

Acceptance for this defect: the label reads horizontally at normal phone size, wraps as a phrase when needed at 2×, and the empty action does not consume several rows of otherwise usable workspace.

### R1 — Desktop native RPE selector is clipped at true 2×: −4 points

**Severity: moderate. Dimension: responsive layout and text enlargement.**

Reproduction:

1. Open the restored **Cold 82 — 自主力量訓練** record.
2. Use a 1440×960 viewport.
3. Double every non-root computed font size, retaining root 16px, zoom 1, visual scale 1 and native appearance.
4. Inspect and keyboard-operate the **RPE** selector.

The RPE select becomes **110.906px** wide at 32px text, but its table cell remains **80px** wide with `overflow: hidden`. Its right edge extends to x=1271.406 while the cell ends at x=1236.5, clipping **34.906px**. The right border and dropdown affordance disappear. Keyboard selection remains operable; the right-side clipping violates the declared enlargement condition.

Evidence:

- [Final desktop RPE 2× screenshot](../../../../evidence/v08/atlas-cold-87/defect-desktop-rpe-2x.png)
- [Final geometry and exact font checks](../../../../evidence/v08/atlas-cold-87/defect-rpe-geometry.json)
- [Original desktop 2× matrix screenshot](../../../../evidence/v08/atlas-cold-87/matrix-record-1440x960-2x.png)
- [Native keyboard selection of RPE 10](../../../../evidence/v08/atlas-cold-87/20-desktop-2x-native-rpe-10.png)
- [Narrow phone RPE remains reachable](../../../../evidence/v08/atlas-cold-87/21-narrow-2x-native-rpe.png)

Acceptance for this defect: the full native select, selected value and dropdown affordance fit at 2× text, with no overflow clipping. A wrapping row or wider column can satisfy this; shrinking the font or changing native appearance would change the test.

## Completed native workflows

### Long multilingual note: native middle editing and persistence

The restored long note was opened with **當日筆記**. The reviewer moved the native caret using keyboard navigation into the middle of the text, at UTF-16 position **2771 of 5516**, then inserted Traditional Chinese, English, Japanese, an emoji, multiple paragraphs and a long unbroken identifier.

Native insertion, **Ctrl+Z**, **Ctrl+Shift+Z**, the visible **儲存** action, browser reload and reopening the note each preserved the expected exact text. The completed note contained **5,846 Unicode characters** when restored into the second runtime.

Evidence: [native middle edit checks](../../../../evidence/v08/atlas-cold-87/native-middle-edit-check.json), [insert](../../../../evidence/v08/atlas-cold-87/17-desktop-true-middle-insert.png), [Undo](../../../../evidence/v08/atlas-cold-87/18-desktop-true-middle-undo.png), [Redo](../../../../evidence/v08/atlas-cold-87/19-desktop-true-middle-redo.png), [restored note](../../../../evidence/v08/atlas-cold-87/28-new-runtime-restored-note.png).

### Four viewports, normal and true 2× font

The note editor was tested at every required viewport. Each run included native focus, caret movement, middle insertion, Undo, movement to the document end, Save, and access to the record's lower work area.

| Viewport | Normal editable height | 2× editable height | Native insertion/Undo | Save closes after render |
| --- | ---: | ---: | --- | --- |
| 1440×960 | 618px | 593px | Passed | Passed |
| 390×844 | 686px | 661px | Passed | Passed |
| 320×568 | 410px | 385px | Passed | Passed |
| 390×480 | 322px | 297px | Passed | Passed |

All eight note states had zero font-ratio and native-appearance mismatches. The editor retained access to the entire long text. The short 390×480 2× state still provided a 297px editable area with a reachable Save control.

The matrix JSON retains an immediate post-click `save_closed_note` observation taken before the UI completed rendering. The separate `save_closed_after_render` observation and subsequent underlying-record screenshots show closure after rendering.

Evidence: [full font/viewport matrix](../../../../evidence/v08/atlas-cold-87/viewport-font-matrix.json), [short 2× middle](../../../../evidence/v08/atlas-cold-87/matrix-note-390x480-2x-middle.png), [narrow 2× top](../../../../evidence/v08/atlas-cold-87/matrix-note-320x568-2x-top.png), [narrow lower work area](../../../../evidence/v08/atlas-cold-87/22-narrow-2x-lower-work-area.png).

### Real export → new runtime native import → re-export, every record field

The reviewer used **資料與設定 → 建立備份 → 下載** to obtain the actual native file, launched a second empty runtime and profile, then used **從完整備份還原 → 選擇完整備份 → 確認還原或接續**. The UI reported **已還原 12 筆紀錄**. The reviewer created and downloaded a new backup from that runtime.

The comparison traversed all **1,098 terminal record fields**, including nested nutrition calculations, arrays, null values, record metadata and relationships. Both exports contained the same 12 record IDs and the same record-kind counts: two exercises, one session, two blocks, six sets and one nutrition record. **All data fields and all other record fields were preserved.** Twelve `userId` fields changed to the new account, and the records header's `ownerId` changed with them.

The exported files and the full field-level comparison are retained:

- [Native export after editing](../../../../evidence/v08/atlas-cold-87/native-export-after-edit.atlas)
- [Native re-export after restoring](../../../../evidence/v08/atlas-cold-87/native-reexport-restored.atlas)
- [Every-field comparison](../../../../evidence/v08/atlas-cold-87/native-roundtrip-all-fields.json)
- [New empty runtime](../../../../evidence/v08/atlas-cold-87/25-new-runtime-empty.png)
- [Native restore completion](../../../../evidence/v08/atlas-cold-87/26-new-runtime-import-complete.png)
- [Re-export](../../../../evidence/v08/atlas-cold-87/27-new-runtime-reexport.png)

The restored nutrition view also displayed the expected 2,225 kcal, 160g protein, 250g carbohydrate and 65g fat on the prior-day record. [Nutrition screenshot](../../../../evidence/v08/atlas-cold-87/34-restored-nutrition-record.png).

### Whole-browser cold offline return

The reviewer called **Browser.close**, observed all old profile-one browser process IDs disappear, then launched a new browser process using the saved profile. Its sole initial page was **about:blank**. Offline mode was enabled before the first target navigation.

The first navigation to the application completed with `navigator.onLine === false`. Through visible navigation, the reviewer reopened the saved training note and verified exact content, inserted an offline marker, saved, reloaded while still offline, and verified the saved text again.

Evidence: [whole-browser protocol and process observations](../../../../evidence/v08/atlas-cold-87/whole-browser-cold-offline.json), [first offline navigation](../../../../evidence/v08/atlas-cold-87/29-cold-offline-first-navigation.png), [cached note](../../../../evidence/v08/atlas-cold-87/30-cold-offline-note.png), [offline save/reload proof](../../../../evidence/v08/atlas-cold-87/32-cold-offline-reload-proof.png).

### First-time native training creation

The reviewer used the home **開始訓練** action, entered a multilingual name, created a blank training, selected **槓鈴深蹲**, added a set, entered **60 kg × 5 / RPE 7**, and recorded the set. Reload preserved all three values. **更多操作 → 結束訓練** returned to the list with **訓練已完成** and the one recorded set.

Evidence: [new session checks](../../../../evidence/v08/atlas-cold-87/native-new-session-check.json), [new set reloaded](../../../../evidence/v08/atlas-cold-87/40-native-new-set-reloaded.png), [session completion](../../../../evidence/v08/atlas-cold-87/41-native-session-finish.png).

## Initial visual evidence

- [Untouched desktop home](../../../../evidence/v08/atlas-cold-87/03-first-desktop-home.png)
- [Untouched phone home](../../../../evidence/v08/atlas-cold-87/04-first-phone-home.png)
- [Desktop training record](../../../../evidence/v08/atlas-cold-87/10-desktop-long-record-top.png)
- [Desktop long note](../../../../evidence/v08/atlas-cold-87/11-desktop-note-reading.png)

## Freeze and cleanup

Phase 1 is final at **93/100**. Phase 2 may assess the installable skill and competitors only after root authorizes it, and cannot change this score.

Both reviewer-owned browser instances were fully closed and their process exits observed in [browser-cleanup.json](../../../../evidence/v08/atlas-cold-87/browser-cleanup.json). Only reviewer-owned runtimes/profiles are cleanup targets. Port 19544 and other agents' processes/files are preserved. No actual training-atlas source, database, backend or configuration was changed; no commit was created.
