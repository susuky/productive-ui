# Independent cold UI review 39

## Verdict

| Product | Score | Daily adoption | World-class | Work I would use it for |
|---|---:|---|---|---|
| 品飲手記 | **97 / 100** | **Yes** | **Yes** | Daily home brewing, recipe comparison, tasting notes and a portable personal coffee history |
| 土間 | **94 / 100** | **Yes** | **Yes** | A small pottery studio's course roster, capacity, waiting list, attendance and participant notes |
| Stillwork | **86 / 100** | **Yes** | **No** | An individual's local conversation ledger, Markdown work notes and basic activity reporting |

品飲手記 and 土間 turn their subject matter into clear working interfaces. Their layouts make the next action apparent, and the complete everyday operations remained usable on both phones with doubled text. Stillwork preserves work just as well, but its first-use purpose is less obvious and its enlarged-text layouts have visible collisions and excessive title height.

The scores and judgments were sealed in [sealed.json](sealed.json) after the planned UI operations. The [rubric](rubric.md) was written and separately sealed before opening the first app. I did not inspect product source, prior evaluations, implementation reports, source patches or another evaluator's work at any stage.

## Scoring

| Dimension | Maximum | 品飲手記 | 土間 | Stillwork |
|---|---:|---:|---:|---:|
| First impression and visual hierarchy | 15 | 14 | 14 | 11 |
| Create, edit and return | 25 | 25 | 24 | 25 |
| Find and organize daily work | 15 | 15 | 14 | 13 |
| Durability and portability | 20 | 20 | 20 | 20 |
| Adaptation and text access | 20 | 18 | 17 | 13 |
| Interaction finish and trust | 5 | 5 | 5 | 4 |
| **Total** | **100** | **97** | **94** | **86** |

The predeclared world-class rule requires at least 90 points, fluent primary work at every tested size, complete native restoration of authored work and relationships, and no blocking primary-work or text-access failure. My Yes judgments apply to the specific recurring jobs in the verdict table. Minor scrolling and menu friction remain visible in their deductions.

## Method and independence

Task: `a6f70d8d51bb44f688d1164af35691eb`. Review date: 2026-12-06 UTC.

The permitted neutral entry document supplied three frozen routes. I served the project's docs directory on my own local port 13939 and opened separate fresh Playwright browser contexts. I learned controls from the rendered UI, DOM and accessibility observations. I used visible form controls and native import/export, without seeding storage or invoking internal product functions.

Before interaction, I saved each first impression. Original inputs contain natural Traditional Chinese, English and Japanese, including ordinary short records and long practical material. The complete strings are retained in the input JSON/TXT files. All data are evaluator-authored.

The browser work used 1440×900, 390×844 and 360×640 viewports. At each size, actual HTMLElement font sizes and numeric line-heights were doubled with the permitted `enlargeText(2)` helper. `observeEnlargedText` recorded the resulting state; after DOM replacement I recorded the stale observation and enlarged the newly rendered elements. The evidence contains 51 text reports: 48 complete states and three rerender observations. The three observations show added/disconnected nodes rather than font-size or numeric-line-height mismatches. The next corresponding complete states are retained.

The raw evidence contains 155 JPEG screenshots. The largest is 150,990 bytes, below the native image tool's 1 MiB limit. I inspected critical first views, populated views, doubled-text layouts and mobile editors through the native image tool. Screenshot dimensions reflect the actual viewport; device pixel scaling was not substituted for text enlargement. [Evidence summary](../../../../evidence/v08/ordinary-cold-39/evidence-summary.json)

## 品飲手記 — 97 / 100

### Everyday work completed

I created a normal morning-coffee record with 18.5 g of coffee, a V60 recipe, grind setting, origin, roaster, roast/process, tasting notes, rating, favorite status and multilingual flavors. I paused the draft, reloaded, resumed and compared the full draft fields. Every saved draft field matched.

I saved it, edited the water to 300 g and temperature to 91 °C, appended a practical afternoon tasting observation, and reloaded. The freeform recipe intentionally retains the originally entered 296 g recipe; both versions of the author's input are preserved.

I then created a long Kyoto weekend tasting record with 16.2 g coffee, 245 g water, 89 °C, an AeroPress method and substantial Chinese, English and Japanese observations. Searches for 京都, Riverbank and しろもも located the intended records. A nonmatching query produced an explicit empty state. Method filtering, rating sorting, returning to the newest view, archive and undo all worked through visible controls.

At both phone sizes I opened the long detail, used the recipe jump, returned to the list, edited and saved at doubled text. The footer actions remained reachable. Complete edited fields and both created IDs survived native export, import in a brand-new context, reload and a second export. [Roundtrip comparison](../../../../evidence/v08/ordinary-cold-39/coffee-roundtrip-compare.json)

### Deductions

| Deduction | Observed effect | Evidence |
|---|---|---|
| Visual hierarchy −1 | The first desktop view gives generous area to the decorative brewing illustration, reducing information density. | [First desktop](../../../../evidence/v08/ordinary-cold-39/coffee-01-first-desktop.jpg) |
| Adaptation −2 | At 360×640 with doubled text, navigation, sort, search and filters consume approximately the first 420 pixels. The first long record begins near the lower part of the initial view. | [360-wide doubled list](../../../../evidence/v08/ordinary-cold-39/coffee-26-phone-360-2x-list.jpg) |

The strongest quality is continuity: entering a cup, resuming an unfinished note, locating a previous brew and comparing quantities feel like one coherent activity. I would adopt it for daily personal brewing. The remaining costs are density and scroll distance; no authored content needed repair.

## 土間 — 94 / 100

### Everyday work completed

I created a Wednesday evening hand-building course with a capacity of two and multilingual course notes. I registered 許日青 and Morgan Lee, then placed 佐藤 遥 on the waiting list. I edited Morgan's practical seating note, marked 許日青 present, cancelled Morgan, promoted 佐藤 into the released seat and reloaded.

The resulting relationships stayed correct: 許日青 was enrolled and present; 佐藤 was enrolled; Morgan remained in cancelled history with the edited note and previous enrollment status. Capacity and the roster reflected the change.

I created a longer winter-table workshop with a Chinese, English and Japanese title and teaching plan. I changed its time from 13:30–16:45 to 13:45–17:00 and added 高橋 みどり / Midori Takahashi with a long, natural description of a breakfast bowl and small flower vessel.

I searched by Chinese, English and Japanese participant information, exercised the waiting-list filter, moved between months, returned with 今天, used the phone course/detail back navigation, expanded the long title, edited a registration and saved at doubled text. The title expansion is a modal with its own return control.

Native backup preview showed eight courses and 26 registrations. I replaced the fresh context's data through the native confirmation, reloaded and exported again. All course/person IDs, capacity values, full text, phone formatting, enrollment links, waiting-list/cancellation state, attendance and cancellation metadata survived. [Roundtrip comparison](../../../../evidence/v08/ordinary-cold-39/pottery-roundtrip-compare.json)

### Deductions

| Deduction | Observed effect | Evidence |
|---|---|---|
| Visual hierarchy −1 | Edit and cancellation links repeat with similar emphasis beside attendance in every roster row. | [Roster and search](../../../../evidence/v08/ordinary-cold-39/pottery-search-en.jpg) |
| Create/edit/return −1 | A routine attendance update requires opening the status menu and choosing a state for each participant. | [Attendance observation](../../../../evidence/v08/ordinary-cold-39/pottery-attendance-first-click-note.md) |
| Find/organize −1 | Searching Morgan locates the course but leaves the matching cancelled participant inside the collapsed cancelled section. | [Morgan search](../../../../evidence/v08/ordinary-cold-39/pottery-search-en.jpg) |
| Adaptation −2 | The long multilingual title at doubled desktop text consumes most of the vertical work area and pushes the roster to the bottom edge. | [Doubled desktop](../../../../evidence/v08/ordinary-cold-39/pottery-22-desktop-2x.jpg) |
| Adaptation −1 | Calendar/navigation and a narrow search field take a large share of the initial narrow-phone list view at doubled text. | [360-wide doubled list](../../../../evidence/v08/ordinary-cold-39/pottery-35-phone-360-2x-list.jpg) |

I would use it for a small studio where one operator moves between reservations and the physical attendance sheet. The date-led rail, clear capacity and durable cancellation history give it an immediately useful daily shape. The few extra menu and reveal steps do not interrupt the tested job.

## Stillwork — 86 / 100

### Everyday work completed

I created a normal studio-visit conversation for 陳沐禾 / Muhe Chen. I drafted a multilingual reply, switched to Documents and back, and verified the draft remained intact. Ctrl+Enter saved the reply and moved the conversation into Waiting. I edited the subject and original message, then reloaded.

I created a second long conversation for 佐藤 遥 / Haruka Sato about a winter workshop, including practical details about four participants, equipment, handouts and language. Chinese, English and Japanese body searches found the intended records. Waiting and Archived filters worked, and I archived the first conversation before the native portability test.

In Documents, I created a short practical checklist and a long workshop run sheet in Markdown. The content includes headings, lists, emphasis, Chinese, English, Japanese and concrete material quantities. I saved, previewed, edited, switched workspaces, reloaded, searched by title/body and navigated document headings. The long original content survived later phone edits and a final reload exactly.

Analytics counted the actual work. The seven-day native CSV contained a row for 2026-12-06 with 2 conversations, 1 reply, 3 document saves and 1 other change, totaling 7 at that point. Later no-content-change saves produced further activity records; these are retained as subsequent observed activity.

Native workspace export/import preserved both conversations, both notes, complete reply text, IDs, note order, selected note, archived-from state and activity record relationships. [Roundtrip comparison](../../../../evidence/v08/ordinary-cold-39/workspace-roundtrip-compare.json) · [Final document comparison](../../../../evidence/v08/ordinary-cold-39/workspace-final-document-compare.json)

### Deductions

| Deduction | Observed effect | Evidence |
|---|---|---|
| Visual hierarchy −2 | The empty Inbox offers manual name, email, subject and message entry; its intended recurring job takes interpretation. | [First desktop](../../../../evidence/v08/ordinary-cold-39/workspace-01-first-desktop.jpg) |
| Visual hierarchy −2 | The large empty first-use frame leaves the small form visually isolated and establishes little working rhythm. | [First desktop](../../../../evidence/v08/ordinary-cold-39/workspace-01-first-desktop.jpg) |
| Find/organize −1 | Phone document heading navigation requires Actions → Outline → heading. | [Phone document](../../../../evidence/v08/ordinary-cold-39/workspace-45-phone-390-2x-document.jpg) |
| Find/organize −1 | An empty document search leaves the previously selected document visible, creating ambiguity about its relationship to the current results. | [Empty document search](../../../../evidence/v08/ordinary-cold-39/workspace-doc-search-empty.jpg) |
| Adaptation −2 | Doubled desktop text makes multilingual initials escape the avatar and touch the adjacent email/name area. | [Avatar overflow](../../../../evidence/v08/ordinary-cold-39/workspace-31-desktop-2x-inbox.jpg) |
| Adaptation −3 | A long conversation subject occupies almost the whole initial phone screen at doubled text. Reaching the actual message requires substantial scrolling; the Reply jump remains available. | [Long phone subject](../../../../evidence/v08/ordinary-cold-39/workspace-39-phone-390-2x-conversation.jpg) |
| Adaptation −2 | The Analytics date range is partially covered/clipped by the range/view toolbar at doubled 390- and 360-wide text. | [360-wide Analytics](../../../../evidence/v08/ordinary-cold-39/workspace-54-phone-360-2x-analytics.jpg) |
| Finish −1 | Before, After and GitHub demonstration links share the workspace menu with everyday import/export actions. | [Recorded UI operations](../../../../evidence/v08/ordinary-cold-39/commands.ndjson) |

I would adopt it for a personal, locally maintained conversation ledger and writing workspace. Creating, editing and preserving the work is reliable in this evaluation. The enlarged-text collisions and reading costs keep it below the sealed world-class standard.

## Portability: complete comparisons

Every first native export was imported through the native UI in a brand-new browser context, followed by reload and a second native export. The recursive comparison includes entire strings, IDs, numeric values, array lengths/order, status fields and object relationships. The independent authored-input comparisons also compare the complete submitted field strings.

| Product | Export comparison rows | Authored field comparisons | Authored differences | Remaining export difference |
|---|---:|---:|---:|---|
| 品飲手記 | 187 | 40 | 0 | `$.exportedAt` only |
| 土間 | 227 | 24 | 0 | `$.updatedAt` only |
| Stillwork | 75 | 14 | 0 | `$.exportedAt` only |

The raw differences remain present:

- 品飲手記: `2026-12-06T03:00:24.431Z` → `2026-12-06T03:01:01.615Z`.
- 土間: `2026-12-06T03:07:04.234Z` → `2026-12-06T03:07:44.316Z`.
- Stillwork: `2026-12-06T03:16:03.860Z` → `2026-12-06T03:16:32.826Z`.

There were no version-field differences. Each product's `*-export-before.json`, `*-export-after.json` and `*-roundtrip-compare.json` retain the full values.

## Viewport and text coverage

| Product | 1440×900, normal and 2× | 390×844, normal and 2× | 360×640, normal and 2× |
|---|---|---|---|
| 品飲手記 | Populated list/detail, long text, recipe | List, long detail, recipe jump, normal-record editor and save | List, detail, recipe, editor and save |
| 土間 | Course rail, long title, course detail and roster | List/detail, full-title dialog, notes, registration editor and save | Search/list/detail, registration editor and save, keyboard field movement |
| Stillwork | Inbox, long conversation, Documents, Markdown preview, Analytics | Inbox/detail/reply/edit, document list/preview/outline/write/save, Analytics | Inbox/detail/reply/edit, document list/write/save/preview, Analytics |

Measured document width matched the viewport and measured controls stayed within horizontal viewport bounds. The native screenshots exposed local visual collisions that a document-width measurement would miss, especially Stillwork's avatar and Analytics toolbar. Those visible effects are included in the score.

## Evaluator mistakes and retained raw failures

These events remain in the evidence and are excluded from product-failure scoring:

1. An initial absolute command cwd was rejected by the tool; I used the supported project-relative cwd.
2. A Coffee phone locator assumed reload would return to the list. The app had correctly retained the detail view. I recorded the state, used the visible back control and continued.
3. The first Pottery attendance click opened its menu. I recorded that intermediate result and explicitly selected Present.
4. I initially treated the Pottery full-title modal as an inline expansion and clicked the background. A later close attempt used the wrong label. Both timeouts are retained; I inspected the visible dialog and used its actual return control.
5. One asynchronous process read returned a queued job. An outer property access failed, and I observed that same job to completion without resending the operation.
6. The first Stillwork name selector matched a visible and a hidden form. Playwright rejected the strict selector before typing. I restricted the selector to the visible form.
7. A first attempt to send the verdict through runtime stdin exceeded the tool input-length limit. It was rejected before execution. The verdict was then written as a new file through the file tool.

The runtime recorded four browser-command errors corresponding to the Coffee locator, two Pottery modal assumptions and the Stillwork hidden-form selector. No page-error or warning/error console event was recorded during the planned UI work. Dedicated error notes and the complete `commands.ndjson` preserve the sequence.

## Evidence and lifecycle

The deliverables are [rubric.md](rubric.md), this report, [sealed.json](sealed.json) and [MANIFEST.json](MANIFEST.json). Full raw evidence is under `evidence/v08/ordinary-cold-39/`; the evaluator-owned runtime script is `.artifacts/ordinary-cold-39/runtime.mjs`.

The manifest lists the original input files, native exports, complete comparisons, screenshots, DOM observations, text-enlargement measurements, geometry observations, first impressions, command log and error notes. No hashes or additional integrity mechanism were introduced.

The owned browser and Python server are closed at the end of this review. Their shutdown evidence is `cleanup.json`; the task process's final observed exit is retained in `runtime-exit.json`. No shared product, README, skill, branch, index or previous evidence was modified.
