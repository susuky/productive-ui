# Kanso 419 — completed ordinary-brief result

## Delivered product

The selected design is **Index**: a continuous white writing surface, a quiet green library rail, a stronger sans serif title, and a compact document navigator. Ordinary paragraphs become navigation destinations when a note has no semantic headings. Existing headings continue to use the original heading navigation.

The native document remains editable in place. The navigator filters the full passage text, shows compact inactive previews, expands the current passage, and reveals the current row when it changes. Short standalone paragraph labels receive a visual divider and stronger weight. These presentation cues do not rewrite block types or document structure. On phones, the navigation action occupies an existing toolbar position and the panel closes after choosing a passage.

The design was chosen from two executed, complete-content compositions. Folio used a framed warm page, dark rail and serif title; Index used a flat writing surface, light rail and visible desktop passage map. Both were rendered in desktop and phone reading/editing states. Fresh reviewer 421 independently selected Index and objected to the repeated text and flat hierarchy in its first passage list. The revision condensed inactive passages and distinguished short labels. The original routes, first response and rejected captures remain. See [design decision](design-decision.md), [first impressions](first-impressions.md), and the [unchanged independent response](../kanso-visual-421/first-response.md).

The only design skill used was the complete frozen package `docs/reviews/v08/skill-refinement-416/candidate`. The technical workflow used the selected ll1 connector and its task skill. Reference material came from official [iA Writer editor/navigation guidance](https://ia.net/writer/support/library/navigation) and [Obsidian outline documentation](https://obsidian.md/help/plugins/outline). The recorded iA images are documented product states; they were not operated installations.

## Handoff

Start with [REVIEWER-START.md](REVIEWER-START.md). It contains the ordinary brief, neutral input locations, launch instructions and full working output. [FREEZE.json](FREEZE.json) records the exact paths and byte sizes.

| Deliverable | Location | Bytes |
|---|---|---:|
| Complete source archive | `evidence/v08/novice-builder-419/kanso-source.tar.gz` | 18,857,748 |
| Complete built application | `evidence/v08/novice-builder-419/kanso-build.tar.gz` | 31,398,381 |
| Complete input used | `evidence/v08/novice-builder-419/natives/input-complete-workspace.zip` | 860,894 |
| Additional original 395 reference | `evidence/v08/novice-builder-419/natives/original-reference-395.zip` | 846,048 |
| Final working native output | `evidence/v08/novice-builder-419/natives/final-working-workspace.zip` | 871,817 |

The source archive contains 569 regular source files and no source symlinks; dependencies are declared by the included package files. The build archive contains 822 regular files. The fast local source overlay and build remain at `.artifacts/novice-builder-419/candidate/`. The runtime entry is [run.mjs](run.mjs).

Representative final views:

- [Desktop reading](../../../../evidence/v08/novice-builder-419/deliverable-desktop-read.png)
- [Desktop editing](../../../../evidence/v08/novice-builder-419/deliverable-desktop-edit.png)
- [390px reading](../../../../evidence/v08/novice-builder-419/deliverable-phone-read.png)
- [390px editing](../../../../evidence/v08/novice-builder-419/deliverable-phone-edit.png)
- [320px reading](../../../../evidence/v08/novice-builder-419/deliverable-320-read.png)

## Public comparison attribution

The public case viewer uses the existing `matched-before-find-staffing.png` and `matched-after-find-staffing.png` pair at 390 × 844. The rendered primary-note text is identical and both observations reach the “分工與時間” destination. Its caption reports **three deliberate inputs → two, same destination**. No human completion-time improvement was measured.

The four `deliverable-desktop-read.png`, `deliverable-desktop-edit.png`, `deliverable-phone-read.png`, and `deliverable-phone-edit.png` images are **final-only visual results**. They are not presented as matched before/after images. [FRAME-PAIRING.md](FRAME-PAIRING.md) names the nearest baseline references and records the actual content, scroll and selection differences. The original runtime remains closed; this attribution uses the retained captures and executed step records.

## Native preservation and continuation

| Native collection | Complete input | Final output |
|---|---:|---:|
| Notes | 36 | 37 |
| Versions | 139 | 142 |
| Attachments | 25 | 25 |
| Aliases | 69 | 71 |
| Links | 7 | 7 |
| Unfinished capture drafts | 1 | 1 |
| Notebooks | 6 | 6 |
| Workspaces | 1 | 1 |

The direct native comparison retains every original note block, all original version records and binary payloads, all original attachment metadata and file bytes, the complete draft record and its unsaved file, and the original workspace collections. The comparison uses JSON values and direct bytes. Storage paths are followed through each native export's attachment records. [Original preservation report](../../../../evidence/v08/novice-builder-419/native-final-original-preservation.json)

The executed ordinary work added one paragraph to the existing workshop plan, preserving its 43 original blocks, and created “下一場工作坊｜交接清單”. After the complete archive was imported into an empty recipient, a further conditional next step was added to that new note. Those actions account for the new note, versions and aliases.

The complete source and build archives were extracted into an isolated recipient application. Its initial empty UI was captured. The original candidate browser and server were closed, and its address was unreachable. The complete native ZIP was imported through the application's UI. The imported 1000×700 workshop image rendered, its original text attachment opened, and the unfinished draft displayed its original text and file. The useful continuation was then saved. The recipient browser and server were both closed and restarted; the complete note text returned exactly and the draft remained unfinished. [Cold return](../../../../evidence/v08/novice-builder-419/recipient-cold-return.json) · [Recipient native operation](../../../../evidence/v08/novice-builder-419/recipient-native-continuation.json)

The first transfer comparison flagged the new note's derived excerpt after the actual continuation. Inspection showed the original excerpt followed by the exact new paragraph. That first report and comparison script remain. The qualified comparison allows that observed excerpt growth for the explicitly edited new note and retains the original blocks, records and 167 file payload comparisons. [Qualified transfer comparison](../../../../evidence/v08/novice-builder-419/native-final-transfer-qualified.json)

## Observed task gain

At 390×844, with the same rendered note text, the baseline route to “分工與時間” used three deliberate inputs: open workspace search, type the phrase, choose the current note's result. The selected design used two: open 文件導覽, choose 分工與時間.

Both observations reached the same block. The baseline evidence is its native search URL target plus the painted section; the candidate evidence is its native caret block plus the painted section. The raw baseline caret read returned no value, so the comparison criterion is locating the section. The record contains no human speed claim. [Matched arrival record](../../../../evidence/v08/novice-builder-419/matched-workflow-arrival.json)

The primary long note exposes 30 actual text passages without changing its native formatting. The original outline was empty for that note because its section labels were ordinary paragraphs.

## Executed checks

Five Vite production builds and three TypeScript checks exited 0. The final source was built and the complete packaged application was operated. [Runtime and build lifecycle](../../../../evidence/v08/novice-builder-419/lifecycle.ndjson)

The supplied rendered audit and actual UI operation covered desktop 1440×1000, phone 390×844, narrow 320×568, and short 390×480 states. Text enlargement was exercised with the root enlarged, with the root fixed, and with layout-container fonts fixed. The navigator search and destination were operated in those enlarged states. Native Chromium zoom was set to 200%, producing 720×500 CSS pixels from the 1440×1000 viewport with devicePixelRatio 2; the passage action still reached its target.

Visual inspection corrected issues missed by a simple page-width check: a 3px cropped phone block handle, wrapping two-digit passage numbers at enlarged text, and a current passage initially below the navigation viewport. Earlier palette audits also found muted text at 4.46 contrast and a translucent placeholder at 3.42; the final default reading/map audits have no findings.

The active-selection audit retains one small-text result for the icon-backed native “送至白板” select value at 0px. Its icon control is visible in the editing capture. The raw audit remains at `audit-desktop-active.json`; the supplied audit was used, not an asserted axe run.

Native editing included Chromium composition input, CJK text commit, selection, undo and redo. The recorded composition start/update events were trusted; the recorded end event was untrusted. Undo changed the entered content and redo restored it exactly. The saved note was then reopened successfully. [Native editing events](../../../../evidence/v08/novice-builder-419/native-editing.json)

History, the original image, the original text attachment, its native file save, and the existing draft were operated. The downloaded original text file matched the input archive's bytes.

## Actual product changes

The exact list is also in [changed-product-files.json](changed-product-files.json).

| File under candidate source | Change |
|---|---|
| `src/App.tsx` | Use paragraph navigation when appropriate; expose the document-navigation action and compare its presentation metadata. |
| `src/components/OutlineNavigation.tsx` | Passage filtering, compact numbered entries, short-label treatment, current passage reveal, existing native destination behavior. |
| `src/lib/documentOutline.ts` | Derive text-passage destinations when semantic headings are absent. |
| `src/lib/i18n-catalog.json` | Navigation labels in the existing locale catalog. |
| `src/main.tsx` | Import the two added presentation stylesheets. |
| `src/passage-map.css` | Passage-map geometry and phone toolbar entry. |
| `src/daily-index.css` | Selected visual composition, responsive reading measure, palette and final visual corrections. |
| `vite.config.ts` | Direct the build cache to the owned 419 artifact scope. |

All task writing stayed within the assigned 419 documentation, evidence and artifact scope. The baseline, formal Kanso project and training-atlas remained read-only. No staging or commits were performed.

## Costs, first outcomes and closure

The record contains 89 controller action entries, including 11 failed entries, 98 screenshots, two complete compositions/eight matched reading-editing combinations, five Chromium sessions, three full native imports and three full native exports. [Costs](../../../../evidence/v08/novice-builder-419/costs.json)

| Recorded milestone, UTC 2026-12-09 | Time |
|---|---|
| Task created | 20:42:08.658 |
| First populated baseline frame complete | 20:46:48.835 |
| First built candidate frame complete | 21:02:08.992 |
| Both complete routes rendered | 21:07:31.529 |
| Final cold-return native export complete | 21:45:47.390 |
| Runtime cleanup complete | 21:56:06.222 |

The first failures include the hidden mobile dock while editing, the initially hidden navigation entry, an ambiguous “段落” label, incorrect initial scroll/panel assumptions, a search locator matching a hidden native option, native save-dialog handling, an early file read, off-screen measurement attempts, and a navigation attempt before the recipient listener was ready. The original screenshots, step code and complete errors remain in [first-failures.json](../../../../evidence/v08/novice-builder-419/first-failures.json) and [actions.ndjson](../../../../evidence/v08/novice-builder-419/actions.ndjson). Pre-execution connector rejections and the later transport interruption are also retained in their original setup/lifecycle records and tool trace.

All 16 tracked children exited 0. Browser contexts were closed, the controller had no descendants at cleanup, and the observed browser process IDs were absent. Seven closed rebuildable directories totaling 160,101,591 apparent bytes were removed. Only the candidate source/build remains under the owned artifact directory. Root filesystem use was 74.808%. [Runtime closure](../../../../evidence/v08/novice-builder-419/runtime-closure.json)

The original managed controller was closed normally, its input pipe was ended, and the final read reports completed, exit 0, no remaining output. [Controller closure](../../../../evidence/v08/novice-builder-419/controller-close.json)
