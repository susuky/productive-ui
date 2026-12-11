# Atlas 514 — the daily workout sequence

**Frozen Atlas 514 resolves three concrete layout and navigation findings from independent review 511 on Atlas 510.** The changes keep the existing data model and controls: a completed Today row begins directly below its tabs, narrow sets use the existing shared column header, and Continue avoids moving visible session controls out of the viewport.

The source froze at **2026-12-10 21:13:37.657 UTC**. Normal TypeScript checking and the production Vite build both exited 0. The complete public replay contains **1,476 regular files: four changed owners and 1,472 unchanged files**, with the inherited exercise-media link retained. [Build receipt](../../../../evidence/v08/atlas-daily-514/03-BUILD.json), [source mapping](SOURCE-MAP.json), [complete replay](../../../../evidence/v08/atlas-daily-514/SOURCE-REPLAY.json).

## What changed and why

### 1. Put the completed record directly under Today’s tabs

The original timeline uses a full-height grid with `grid-auto-rows:1fr`. Its only record stretches to 261.5625 px and vertically centers the content far below the tabs. Atlas 514 gives implicit rows their content height and aligns them at the start. It keeps the existing record, tab controls, adjacent exercise-progress column and other active hero.

At 1440×1000 after the same native completion and normal reload, the tab bottom remains at 464.453125 px. The record row begins at 468.453125 px on both sides; its height becomes 70 px and its center moves from 599.234375 to 503.453125 px. [Measured geometry](../../../../evidence/v08/atlas-daily-514/MATCHED-DAILY.json).

### 2. Share column labels and keep history beside Previous

The logger already has a valid shared-column mode and a semantic `thead`. A later container rule hid that header throughout narrow layouts and restored labels in every input cell. Atlas 514 limits that fallback to genuinely tighter containers. At the tested 320 px viewport, the existing header displays **kg / Reps / RPE once**. **Nine repeated per-cell labels become zero.** The nine native field accessible names and all 33 complete reopened control values remain equal across versions. The completed Bench table height changes from 240.5625 to 209.59375 px.

The original Previous button remains a direct button with the same `bringPrevious` handler and disabled conditions. Its adjacent existing ActionMenu component contains the complete read-only history, including the original date and all three set summaries and annotations. The independent history sentence below the card is removed. The tool area remains 96 px high in the measured completed state; the new history entry shares the existing toolbar. The menu fits the 320 px viewport and Escape closes it. [Full-value comparison](../../../../evidence/v08/atlas-daily-514/06-MATCHED-NATIVE.json), [Previous operation receipt](../../../../evidence/v08/atlas-daily-514/09-PREVIOUS-OPERATIONS.json).

### 3. Keep the existing header and Finish in the recording screen

The original Continue route requests the next block and always scrolls that block to the top. The natural starting position already fits the session header, Finish and the next complete input row at both tested phone widths.

Atlas 514 checks those existing bounds before scrolling. When the header and the next row already fit between the fixed top bar and bottom navigation, it leaves the natural position intact. The original block and next-row positioning remains available when they do not fit.

| Native Continue | Atlas 510 | Atlas 514 |
|---|---:|---:|
| Session header top, 390 px | −93 px | 60 px |
| Finish top, 390 px | 3.390625 px | 156.390625 px |
| Session header top, 320 px | −112 px | 60 px |
| Finish top, 320 px | 7.578125 px | 179.578125 px |
| Horizontal overflow, both widths | 0 px | 0 px |

In 514, the next complete row ends at 556.21875 px on 390 and 579.40625 px on 320; bottom navigation begins at 785 px. After the native Bench Log, the next Row input occupies 539.328125–598.0625 px. After the last Log, the existing Finish remains at 156.390625–200.390625 px without scrolling. No duplicate completion control or new explanation row was added. [Matched entry and completion geometry](../../../../evidence/v08/atlas-daily-514/MATCHED-DAILY.json).

## Native data and operation

Each version uses a separate empty recipient and restores the same original **409 records, seven files and 11 drafts**. The native path starts with the original 3/5 workout. The final Bench set is entered as **44 kg × 9** and the final Row set as **18 kg × 11**, followed by Log, Finish, Back to Today, normal reload, and opening the exact completed record from the visible Today list.

All 37 complete initial controls and all 33 complete reopened controls match across versions. All five complete saved set payloads match; the original session identity and date survive the native completion and reload. The independent previous-history view preserves its entire three-item text. Rest starts and stops on both versions. On the tested completed record, one direct Previous click leaves the saved sets and control values unchanged on both sides; the direct handler is preserved. [Native checks](NATIVE-CHECKS.md).

Both native exports were saved through Chrome’s real Save dialog. Each contains all 409 original record identities. The 406 unaffected complete record payloads remain equal to the input, the original three already-recorded sets retain their full values, and changes are confined to the two logged sets and completed session. All seven media files compare equal by complete bytes. The one plan draft and ten session-note drafts retain their complete values after mapping the recipient account identity. The two original exercise photos load at natural width 384 and compare byte-for-byte with the baseline distribution. [Export comparison](../../../../evidence/v08/atlas-daily-514/08-NATIVE-EXPORT-COMPARISON.json), [drafts, Rest and photos](../../../../evidence/v08/atlas-daily-514/10-DRAFTS-REST-PHOTOS.json).

## Source and method

The four owners are:

- `apps/web/src/components/Atlas463.css`: intrinsic Today rows.
- `apps/web/src/components/SetLogger.css`: the existing shared-column breakpoint and same-toolbar history popup.
- `apps/web/src/components/SetLogger.tsx`: complete history in the existing ActionMenu beside the unchanged Previous button.
- `apps/web/src/pages/Training.tsx`: skip unnecessary entry scrolling when the existing controls already fit.

Shipping Skill 496 supplied the refinement and interaction method: inspect actual current screenshots and owners, follow entry → work → saved → return, preserve existing action footprints, and verify the affected adjacent operations with real input. [Refinement method](../../../../skills/productive-ui/references/refinement.md), [interaction method](../../../../skills/productive-ui/references/interaction.md).

Four matched pairs cover the exact completed Today, reopened 320, and Continue 390 / 320 states. Two fresh primary views preserve the original 3/5 Today state at 1440×900 and 390×844. The primary comparison retains initial Atlas 447 as its before source; the focused pairs use Atlas 510. [Matched pairs](MATCHED-PAIRS.json), [primary source association](PRIMARY-COMPARISON.json).

Independent review **511 belongs to frozen 510**: first look 8.1, try 8.5, daily use 8.3, world-class 8.0 / No. These original judgments stay attached to 510. This author report assigns no independent product score to 514.

## Retained failures and closure

The baseline completion had already succeeded when a driver waited for a hidden desktop select instead of the visible timeline. A subsequent driver-edit syntax error was corrected before native work resumed. The Chrome export path used a system Save dialog rather than a download event; the same pending export was continued, and Save was clicked after Enter left the dialog open. The initial export inspector also assumed the wrong container format before the completed archive was available. All original diagnostics remain private and the concrete recovery steps are retained in [First Failures](FIRST-FAILURES.md).

The owned controller quit normally and its output was drained through byte 32166, exit 0, at **21:18:11.113 UTC**. Both contexts closed, all 25 owned process groups were gone, ports 30660–30669 were closed, and X164 was absent. [Closure receipt](../../../../evidence/v08/atlas-daily-514/CONTROLLER-CLOSE.json). Public delivery is limited to the exact [manifest](PUBLIC-MANIFEST.json).
