# First independent verdict — ordinary-current-cold-10

Frozen from operated UI before reading Productive UI input, author documentation, implementation source, diffs, tests, prior reviews, scores, or comparative claims.

## Decision

I would use all three for the ordinary tasks described. A has the strongest original visual identity. B clearly improves daily work over its baseline. C makes a worthwhile contextual improvement to an already good experience while preserving entered work.

World-class is scoped here to the tasks operated: exceptional clarity and craft, main-workflow completion, useful recovery, and sound exercised layouts. A earns a bounded Yes for coffee capture → retrieve → repeat, with small filter-state defects. B earns No: enlarged text exposes a concrete accessibility defect and its visual treatment is competent rather than exceptional. C earns a bounded Yes for the narrow overlap-and-cover workflow; the rest remains the strong supplied baseline.

The runs support Productive UI as a strong general UI default. They do not support uninstalling all nine alternatives or consistently world-class output from every ordinary prompt.

## Independence and scope

- Opened A and C before B; opened B after its implementation was declared frozen.
- Independent Playwright contexts for A, B, C and both baselines. A import used another fresh context.
- Operated 1440×900, 390×664, 320×568, and 390×360 short form/dialog states.
- Text stress: captured all elements' original computed font sizes and doubled them at 390×664. This is text-only stress, not browser page zoom.
- Only file read before this verdict: permitted data fixture `docs/studies/current-input/continuation/baseline/entered-work.json`. Observed runtime DOM/localStorage; read no application source.
- Original and corrected probes remain in `probe-log.jsonl`. No app, baseline, skill or shared service changed; no git operations.

## A — 回甘 coffee notebook

Warm paper, forest green/rust accents, Chinese serif headings, small brewing illustrations and a strong list/detail split feel specific to coffee. Mobile list/detail remain deliberate at 320px. The form separates bean identification, tasting and optional recipe, with reachable footer actions in a short viewport. I would use it daily.

The best product decision is 照這杯再沖: it retains bean/origin/roaster/processing/method and exact recipe while resetting the new cup's tasting notes, rating and favorite. That closely fits the real goal.

### Operated evidence

Created 台灣 / 阿里山・鄒築園蜜處理, five stars, favorite, 桂花烏龍 custom flavor, tasting notes, 18g/270g/91°C/2:50/Comandante 23 and pour steps. Closed/reopened draft, reloaded, saved, retrieved by custom flavor + favorite, repeated recipe, archived and restored. Exported nine notes, imported into a fresh context without duplicate sample IDs, and reloaded all nine. Malformed JSON gave readable feedback while keeping all nine.

Injected a storage quota failure in this isolated page. The form stayed open with input retained and a Retry action. Restoring writes and retrying persisted the cup. Blank required bean input prevented save. Tab from the last action returned to modal close.

### Friction

1. With Worth repeating selected and no matching search, two 清除篩選 controls appear, including a separate low page action (`a-09-320-empty.png`).
2. Clear filters clears search but retains favorite scope. The wording implies a broader reset. Tapping 全部 recovers.
3. Six labeled demo cups dominate first use of a personal notebook; removing examples is a secondary menu operation.

Preference: no supplied baseline. Daily use: **Yes**. World-class for operated coffee workflow: **Bounded Yes**, with polish debt.

## B — Release queue

I clearly prefer the app. It reclaims the empty default detail area, displays release notes in the desktop list, and places owner selection beside each release. Routine assignment no longer needs open detail → choose owner → save. All eight releases fit at 1440×900. Mobile rows retain title, ID/service, status and owner without a full secondary row.

### Operated evidence

Changed owner inline, reloaded and observed persistence. Opened a blocked release, archived/restored it, combined Blocked + owner search, used previous/next, exported eight releases. A pending owner draft survived navigation and reload; detail explicitly said Unsaved changes while CSV retained saved ownership. The / shortcut focused search.

Storage quota failure produced inline failure + Retry, retaining the pending selection. Restoring writes and retrying persisted it.

### Friction

- At 390×664 with text doubled, the filter row expanded document width to about 545px; Ready/Archived spill offscreen. Header title crowds vertically (`b-text200.png`). This materially affects large-text use.
- Restore/export feedback persists as a full mobile row until dismissed, above the detail work.
- Owner auto-saves in list but requires Save in detail. Feedback and draft retention are good; the same field has two persistence modes.

Preference: **App**. Daily use: **Yes**. World-class for operated scope: **No**.

## C — MEND continuation

The main page, editor, ordinary overlap, validation and storage failure initially appeared identical to baseline. That first observation remains. The gain appeared when keeping Priya on Clothes worth keeping leaves Toasters & kettles uncovered.

The app inserts Available cover into that session, offering Tom or Elliot and excluding time-conflicting Marta. Baseline only says Needs a volunteer. Selecting Tom shows specialization, removes the warning, and changes Save assignment to Save assignments. It completes the next necessary job in the same dialog without main-page clutter (`c-11-uncovered-app.png`, `c-11-uncovered-baseline.png`, `c-12-cover-320.png`).

### Operated evidence and preservation

Saved Priya on Clothes + Tom covering Toasters. Overlaps went from 2 to 1, all six sessions stayed staffed, and Tom's later bike session remained. Reload preserved both assignments. One Undo restored the exact original stored sessions and history from entered-work.json.

Edited the existing s4 note, reloaded, observed other fields retained, and undid it. Invalid end-before-start gave inline guidance and kept editor open. Quota failure preserved editor/input; retry succeeded. CSV included original entered note and all six sessions. Native modal focus stayed out of background controls; Escape returned to triggering Edit. At 390×360, Cancel and Save assignments stayed at y292–336; body scrolls (`c-13-cover-short.png`).

### Friction and scope

Replacement specialization appears only after selection; showing it beside options would speed informed choice. Cancel discards unsaved note edits, with no retained note draft. Main-page visual change is small; the observed gain is completing cover assignment.

Preference: **App**. Daily use: **Yes**. World-class for operated overlap-and-cover workflow: **Bounded Yes**.

## Preserved harness corrections

- Some exact role locators used visible words where controls had more specific accessible names; corrected to observed names/IDs.
- A saved mobile detail hides its list/search; corrected by using visible Back-to-notes.
- Archive Undo restores A to detail but B to queue; initial follow-ups assumed the wrong surface.
- First A import observation/reload preceded asynchronous parsing. Corrected settled import reached nine, survived reload, and malformed input retained all nine.
- C changes singular Save assignment to plural Save assignments after cover selection. Corrected action used its observed stable ID.
- Early B detail captures caught entry transition. `b-12-draft-settled.png` is the stable correction. Full-page modal/sticky captures can include off-viewport compositing; viewport captures support short-dialog conclusions.
- First attempted report write exceeded stdin tool input length and was rejected before execution; this dedicated new-file write is the first saved verdict.

No author test result contributed to this verdict.
