# Independent first verdict — ordinary-final-cold-12

Frozen at: 2026-12-05T01:32:12.119797+00:00

This verdict was written after operating the rendered refinement-2 apps and before reading Productive UI's skill, application source, prior reviews, builder records, task registration, baselines, or first-delivered apps. No prior reviewer folder was read. The score reflects the current delivered builds, not an inference about the original builder.

## Verdict

| App | Score / 100 | Would use daily? | World-class for the demonstrated task? |
| --- | ---: | --- | --- |
| A — 回甘 coffee journal | **94** | **Yes** | **Near, not yet** |
| B — Release queue | **92** | **Yes** | **No; strong professional utility** |
| C — MEND volunteer rota | **96** | **Yes** | **Yes, for this compact scheduling task** |

A score in the nineties means unusually strong finished-product work. “World-class” here requires outstanding task fit, coherence, legibility, and continuity of real user work; feature count is not a substitute. Reference lenses are the directness of Linear-style triage, the editorial reading quality of mature journals such as Day One, and the availability/conflict clarity of finished scheduling products. These are design-quality comparisons, not runtime trials of those products.

### A — 94 / 100

The warm paper/forest/rust palette, Chinese serif headings, restrained illustration, reading/list split, clear favorites, and recipe summary are distinctive and coherent. The mobile layout becomes a useful list/detail flow. This is substantially more finished than a collection of pretty cards.

Deductions, totaling 6:
- **−2 adaptation:** at 390 × 400 with actual font sizes and line heights doubled, the date input stays about 132 px wide and visually truncates the year. Evidence: `screens/A-settled-text-200-date.png`, action `A-date-200`.
- **−2 capture efficiency:** the new-cup form has a long sequence before its optional recipe section; the 390 × 400 view has a small scrolling body between header and persistent actions. It remains usable, but rapid diary capture is less effortless than the reading view.
- **−1 hierarchy with personal content:** a natural origin plus bean name becomes a long composite card heading at 320 px. “台灣・阿里山・週六晨光・阿里山” occupies multiple lines and makes the list much less compact. Evidence: `screens/A-final-personal-list-320.png`. The entered values are intentional; no data was lost.
- **−1 novice polish:** importing personal notes into a fresh profile retains the six demonstration cups, so arriving at a personal journal requires a separate, clearly available sample-removal action. The behavior preserves existing records, but adds one onboarding step.

Real outcomes:
- Created “週六晨光・阿里山”, origin “台灣・阿里山”, roaster “山路咖啡”, light roast, honey process, V60, five stars, favorite, 茶感 / 桂花, 16 g / 240 g / 92°C / 2:30, K-Ultra 6.2, and multi-pour steps.
- Closed the unfinished form with 先放著, reloaded, resumed, and verified all entered values.
- Reused the recipe on 2026-12-06 at 91°C; tasting/rating/favorite were reset for the new cup while recipe inputs were preserved. This is an appropriate distinction between a repeat recipe and a repeat sensory judgment.
- Flavor search 桂花 found the rated first cup. Favorite filtering worked.
- Removed six demonstrations, undid removal, removed them again, archived a personal cup, and undid the archive.
- Downloaded the actual JSON; read its two personal records and all recipe values. Imported that file into a separate browser context and observed both records.
- Created “午後拿鐵・巴西” with “牛奶 150ml，像榛果巧克力。” A temporary browser Storage.setItem failure kept the form and displayed a retry action. Retry succeeded after restoration, and the personal total was 3 after reload.

### B — 92 / 100

The queue is readable, calm and immediately operational. Blocked rows carry restrained emphasis; owner selection is directly in the row; search, filters and the mobile card treatment keep daily work straightforward. The wide desktop detail state is less compositionally resolved than A or C.

Deductions, totaling 8:
- **−3 desktop spatial balance:** the open-detail layout reserves roughly 70% of its width for a sparse list and roughly 340 px for the actual release detail. The center becomes a broad empty area while release content remains narrow. Evidence: `screens/B-settled-desktop-detail.png`.
- **−2 interaction consistency:** changing an owner in a row saves immediately, while the same owner control inside detail creates an unsaved draft and needs Save. Both paths are safe and recoverable, but the user must learn two saving rules for the same action.
- **−1 mobile access cost:** opening a release replaces the queue; the short-viewport detail spends its initial screen on navigation, metadata, title and note before reaching assignment. Scrolling works, including doubled text. Evidence: `screens/B-unsaved-owner-short.png`, `screens/B-text-200-owner-short.png`.
- **−1 copy finish:** the export review says “1 releases in this view.” Evidence: action `B-export-unsaved-result`.
- **−1 visual finish:** competent hierarchy and spacing, but the detail view and neutral queue feel less deliberately composed than the best finished productivity tools. This is a subjective craft deduction, not a missing feature demand.

Real outcomes:
- Found Billing / REL-107, assigned Mina directly, then chose Nora inside detail without saving.
- Navigated back, reloaded, and observed Nora and an Unsaved marker. Reopening/exporting preserved the pending change.
- Requesting export opened a meaningful review showing “REL-107 Mina → Nora”. Save & export downloaded a real one-row CSV with owner Nora, unchanged notes, and blocked status.
- Saved assignment survived reload. Archive reduced active/blocked counts; Undo restored REL-107 and its status.
- Blocked filtering returned the three expected releases.
- Injected a local write failure during direct assignment of REL-105 to Alex. The row showed Unsaved, “Couldn’t save this assignment”, and Retry. Retrying and reloading retained Alex.

### C — 96 / 100

This is the strongest of the three current builds. The schedule, names, notes and conflicts form a coherent work surface. The overlap resolver asks a concrete staffing question and shows both sessions. When one choice would leave a session empty, it supplies available cover with specialties. This is a real improvement to the job, with unusually good continuity of entered work.

Deductions, totaling 4:
- **−2 short-window adaptation:** at 390 × 400 with actual 200% text, a two-line title plus persistent footer leaves only a narrow scrolling band for session inputs. Every tested control remains reachable, but the reading/editing rhythm is cumbersome. Evidence: `screens/C-text-200-editor-short.png`, `screens/C-text-200-edit-scrolled.png`.
- **−1 notation consistency:** the schedule uses 24-hour times while Chromium's native time inputs display AM/PM in this browser locale. The values are correct; the editor asks the user to translate format.
- **−1 compact metadata:** at 320 px, location/date/save metadata is small relative to the schedule and title. Core session content remains readable. Evidence: `screens/C-resolved-mobile-320.png`.

Real outcomes:
- Edited “Clothes worth keeping” to “Clothes worth keeping — winter repairs”, added a multiline note, deliberately left Ends blank, closed and reloaded. The original row retained its saved name and showed Resume; resuming recovered the changed title, multiline notes and blank time.
- Restored 11:30 and saved.
- Resolved Priya's overlap by assigning her to the clothing session and assigning available Tom to Toasters & kettles; all sessions stayed covered.
- Reloaded and used Undo successfully; prior assignments returned while the previously saved title and notes remained.
- Then kept Priya on Toasters and Marta on clothing; kept Elliot on Chairs and Priya on Lamps. Final state: **6/6 covered, 0 unstaffed, 0 overlaps**.
- Saved the bike note “Tom checked the blue bike.\nNeed 2 × 700c tubes, then a brake test.” through an injected write failure and Retry. Reload retained it.
- Downloaded actual CSV and HTML. CSV contained six correct sessions, multiline notes, names, times and no overlaps. Opened the downloaded HTML in a separate browser context: the shareable schedule rendered all six sessions and edited notes correctly.
- Volunteer filter Marta returned her sessions; the zero-overlap view displayed “No overlaps left” with a direct route back.

## Test boundary and artifacts

All apps were isolated browser contexts at 1440 × 900, 390 × 664, 320 × 568, and 390 × 400. Each also received actual 200% computed text size and line-height enlargement, not page scaling. No tested page had horizontal document overflow. Screenshots document both overview and active editing states.

The local-write failure was temporary replacement of browser Storage.prototype.setItem with a QuotaExceededError, restored before Retry; application files were not edited. These tests exercise the surfaced local write/retry path.

Application page errors: **0**. Harness exceptions were selector/name assumptions, dynamic singular/plural save labels, one export expectation before its confirmation dialog, and the setup expression for the first write-failure injection. They are recorded in `actions/events.json` and are not application failures. A briefly faded detail screenshot was recaptured after its entry transition settled; no contrast defect is inferred from the transitional image.

Evidence is in `screens/`, real files in `downloads/`, entered commands and observed values in `actions/events.json`, isolated final browser state in `actions/*-final-storage.json`, and errors in `actions/page-errors.json`.

No source-level diagnosis or original-workflow attribution is part of this frozen verdict.
