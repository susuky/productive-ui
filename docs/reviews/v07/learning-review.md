# Independent learning-product review — v0.7

**Course Hub, System Design and DSA each score 100/100 after the observed repairs and independent browser retests.** All completion gates passed for the workflows below.

| Case | Final score | Reviewed workflow |
|---|---:|---|
| Course Hub | **100** | Saved lesson → resume/back; catalogue → category/search → actual reader |
| System Design | **100** | Unit → live diagram → scenario/workload → saved reading and next unit |
| Data Structures & Algorithms | **100** | Lesson → reasoning → actual exercise → result; saved notes and reading continuity |

Reviewed on **2026-12-04**, with first inspection at **05:52:38 UTC** and final observed results by **06:07 UTC**. Reviewer: independent agent **/root/review_v07_learning**, GPT-6 Astra Pro. The reviewer did not edit product source. **/root/margin_design** implemented reported corrections, which were independently reopened afterward.

## Scope and evidence

The live applications came from `D:/projects/learn_cs/.productive-ui-v07/current/`, using the existing `coursehub`, `system-design-notes` and `data-structures-algorithms-notes` copies. The public captures use the supplied fictional teaching and catalogue fixtures rendered in those real apps. Independent journeys used the real controls and actual reading/practice content; Course Hub ran with a separate temporary store.

The reviewer inspected desktop **1440 × 1000**, phone **390 × 844** and narrow **320 × 568** captures. Browser: **Google Chrome 157.0.8103.79 on Windows**. An exploratory desktop exercise also ran at 1280 × 800 through WebCodex browser-tools. Reviewer-authored Playwright runs completed the narrow journeys. The desktop text test set the document root font to 200%; DSA body text measured 34.56 px and all three apps stayed within the viewport.

The [rubric](../../design-quality-rubric.md) has ten criteria, each scored 0–5; the sum is multiplied by two. First-pass visual marks are preserved below. Complete totals follow the finished browser review. A 5 records observed full-credit behavior with no material correction remaining in this stated scope.

- [Machine-readable review](learning-review.json)
- [Independent journey results](evidence/learning/independent-journeys.json)
- [Preserved first-pass observations](learning-firstpass/observations.json)
- First-pass images: `learning-firstpass/{coursehub,system-design,dsa}/current-*.jpg` — 15 original captures retained before repair.

## First pass → correction → retest

| Finding | Initial observed consequence | Implemented correction | Independent retest |
|---|---|---|---|
| HUB-01 · catalogue density | At 320 × 568, the first course began at y509.8125. A separate heading, search row and filter row left only the card's upper edge visible. | Search and sort join 教材 in one 44 px row. Search expands from that existing row. | First course now starts at **y445.8125**, ends at **y544.0625**, and fits completely. Search and sort each measure **44 × 44 px**. |
| HUB-02 · hidden final category | 學習方法 was beyond the visible strip with no clear continuation cue. | A direction control appears when the strip overflows; focus brings the selected category into view. | At 320 px the last category was hit-testable and Enter filtered to its course. At 390 px all labels fit and the direction control is hidden. |
| HUB-03 · matched evidence | Desktop sorting changed the order before phone captures; assigning fixture names by DOM index moved the 38% state and icon to another displayed title. | Names map to stable course IDs; server order resets before each viewport. | Desktop, phone and narrow now consistently pair **動作控制**, the layered icon and **38%**. |
| SD-01 · persistent chrome | Two top rows occupied about 118 px; fixed pagination occupied y494–568. The normal narrow first frame hid the core graph, and the aligned diagram's narrative ran behind the footer. | Reading controls move into one mobile topbar; theme moves into the existing drawer; pagination moves into document flow. | Topbar measures **60 px**. The normal narrow frame exposes the live graph; the aligned frame shows the complete narrative and step controls without an overlay. |
| DSA-01 · successful composition | The open question, reasoning and follow-through already formed a complete visible sequence at 320 px. | No DSA source correction was required. | Completed a real exercise and recovered the exact note and bookmark after reload. |

First-pass visual scores, in rubric order for the first five criteria:

| Case | First impression | Composition | Typography | Assets and character | Finish across states |
|---|---:|---:|---:|---:|---:|
| Course Hub | 4 | 4 | 5 | 5 | 4 |
| System Design | 4 | 4 | 5 | 5 | 4 |
| DSA | 5 | 5 | 5 | 5 | 5 |

The original visual observations remain alongside the retests. Initial aggregate totals were left open until independent behavior inspection was complete.

## Course Hub — 100/100

**Brief:** Resume the saved lesson, distinguish recent and completed reading, and find another course through visible catalogue controls.

| Criterion | Score | Observed evidence |
|---|---:|---|
| First impression | 5 | The complete saved title and blue resume action dominate desktop and phone. The 62% position connects the large daily workspace to an actual saved lesson. In the final320 px frame the first catalogue entry is also fully visible. |
| Composition | 5 | The daily reading and goal share one panel; desktop uses a clear two-column split. On phone 教材, sort and search occupy one 44 px heading row. The first card moved from y509.8125 to 445.8125, reclaiming64 px. |
| Typography | 5 | The long saved title wraps in full at 320 px; source title, position, course names and secondary recent-page text have distinct sizes and weights. No page overflow appeared at the declared widths or the desktop 200% root-font setting. |
| Assets and character | 5 | Blue navigation and actions, pale surfaces and consistent subject icons preserve the established Course Hub identity. Progress is carried by the entry's lower edge and text, making the catalogue's state part of its geometry. |
| Finish across states | 5 | Visited, completed and untouched entries remain visibly distinct. Search opens at the existing catalogue heading; Escape clears the query and restores focus. The final-category continuation is visible at 320 px and unnecessary at 390 px, where all categories fit. |
| Discovery and completion | 5 | Independently followed the saved resume action into the real System Design reader and used browser Back. Opened full-text search, selected a real DSA result and reached its reader. The last category was reached through the visible direction control and activated with Enter. |
| Continuity and control | 5 | The source title and0.62 saved position matched the seeded learning store. Resume and browser Back preserved a useful home state. Search clear/refocus and sort cancellation/refocus worked from the relocated controls; supplied verification also covers persisted reordering. |
| Responsive and accessible interaction | 5 | Search and sort measured44 × 44 px on both phone widths. The category continuation measured44 px; its final category was hit-testable and keyboard-activatable. At 320 and390 px the full first course fit, with no horizontal document overflow. |
| Frontend behavior | 5 | Actual resume, full-text result navigation, category filtering and focus return completed in a temporary server-backed store with zero page errors. The capture fixture now maps names by course ID and resets order for each viewport, preserving title, icon and progress correspondence. |
| Fit to the brief | 5 | The result preserves the familiar catalogue, blue identity, notes and Course Agent entry while exposing saved reading as the main action. The extra search row and hidden final category were repaired without introducing a new vertical section. |

**Completion gate:** Passed for the declared saved-reading and catalogue workflow.

Views: [desktop](../../cases/products/coursehub/v07/current-desktop.jpg), [phone](../../cases/products/coursehub/v07/current-phone.jpg), [narrow](../../cases/products/coursehub/v07/current-narrow.jpg). [Source record](../../cases/products/coursehub/v07/source.json) · [change patch](../../cases/products/coursehub/v07/change.patch) · [supplied verification](../../cases/products/coursehub/v07/verification.json).

## System Design — 100/100

**Brief:** Read a unit, inspect its live system diagram, step through a scenario, vary its workload and continue reading.

| Criterion | Score | Observed evidence |
|---|---:|---|
| First impression | 5 | The pale lesson surface and dark system workspace provide a clear visual center. The final320 px first frame exposes the live graph and its Next/Play controls; at 390 px the diagram and complete active explanation are visible in the first reading frame. |
| Composition | 5 | The mobile header now occupies60 px instead of two rows totaling about 118 px. Pagination sits in document flow. In the aligned320 px diagram view, graph, complete explanation and step buttons are visible together, without a footer overlay. |
| Typography | 5 | Title, node role, live numeric value, step count and explanation have distinct reading roles. The compact graph retains legible labels at 320 px; long explanatory copy wraps without clipping. Desktop 200% root-font setting produced no document overflow. |
| Assets and character | 5 | The mint active-node outline, dark dotted workspace, restrained role icons and arrows form a technical identity grounded in the actual system. Desktop's four roles follow the processing sequence left to right; phone retains the connected topology. |
| Finish across states | 5 | Initial, next, reset and changed-condition states retain the same diagram frame. The relocated tools stay reachable while reading. The theme control works inside the drawer, applies dark mode, persists across reload and returns menu focus on Escape. |
| Discovery and completion | 5 | Independently used Next, changed the scenario condition, increased workload with ArrowRight and reset to the first step. Next-unit navigation reached the actual next unit through the in-flow destination. |
| Continuity and control | 5 | Bookmark state survived reload. Unit and chapter view controls still changed the reading mode after relocation. Theme selection survived reload; next-unit navigation preserved a working lesson route. |
| Responsive and accessible interaction | 5 | At 320 px the toolbar is one 60 px row and the document does not overflow. Primary scene controls are44 px high in the inspected captures; keyboard workload adjustment moved1 to 2. Icon-only bookmark, completion and search controls retain explicit accessible names. |
| Frontend behavior | 5 | The independent scene, condition, workload, reset, bookmark and navigation paths completed with zero page errors. The relocated theme and reading-mode controls operated correctly. Supplied focused/offline continuity records remain linked separately. |
| Fit to the brief | 5 | The refinement preserves the existing reader, course navigation and real diagram while putting the working system ahead of persistent chrome. The short-phone obstruction identified in the first pass is resolved. |

**Completion gate:** Passed for the declared reading and live-diagram workflow.

Views: [desktop](../../cases/products/system-design/v07/current-desktop.jpg), [phone](../../cases/products/system-design/v07/current-phone.jpg), [narrow](../../cases/products/system-design/v07/current-narrow.jpg). [Narrow diagram](../../cases/products/system-design/v07/current-narrow-diagram.jpg). [Source record](../../cases/products/system-design/v07/source.json) · [change patch](../../cases/products/system-design/v07/change.patch) · [supplied verification](../../cases/products/system-design/v07/verification.json).

## Data Structures & Algorithms — 100/100

**Brief:** Read one lesson, inspect its reasoning, complete the linked practice and return with saved learning state.

| Criterion | Score | Observed evidence |
|---|---:|---|
| First impression | 5 | Desktop and phone immediately read as an editorial lesson: cream paper, dark forest title, compact inline code and a clear reasoning question. The first useful action is reading; the green practice control leads the follow-through. |
| Composition | 5 | The question, disclosure, practice, recall, notes and complete next-unit destination form one continuous section. At 320 × 568 the open reasoning and all three action controls fit together without a fixed footer. |
| Typography | 5 | Chinese display, body and control roles remain distinct. Inline examples stay readable; full destination titles wrap. At 1440 px with200% root text, body text measured34.56 px and the document did not overflow. |
| Assets and character | 5 | Cream, forest green, restrained hairlines and monospace code create a coherent technical reading identity. The colored action strip gives the lesson's worked example a clear endpoint without competing illustration. |
| Finish across states | 5 | Closed and open reasoning, expanded notes, exercise submission, correct-answer feedback and completion retain readable spacing. The narrow selected block keeps the same order as desktop. |
| Discovery and completion | 5 | Independently opened reasoning, started the real linked exercise, entered the correct answer, observed 答對了 and finished the set; the app reported one answer and one independently correct result. |
| Continuity and control | 5 | Independently saved an exact note and bookmark, reloaded, and recovered both. Next-unit navigation reached c01-big-o; switching chapter and unit modes retained the active reading route. |
| Responsive and accessible interaction | 5 | At 320 × 568, keyboard Enter operated the reasoning disclosure; visible next-unit and practice controls worked. Target grouping, names and saved-state feedback were inspected. Desktop 200% text reflow remained within1440 px. |
| Frontend behavior | 5 | The changed follow-through remained bound to the active lesson. The reviewer completed the real exercise and persistent-note paths with zero page errors. Supplied focused and continuity records additionally retain offline and export/import coverage. |
| Fit to the brief | 5 | The refinement keeps the existing cream-and-green reader and course content while removing the old separation between reasoning and practice. No material correction remained in the declared reading-to-practice scope. |

**Completion gate:** Passed for the declared reading-to-practice scope.

Views: [desktop](../../cases/products/dsa/v07/current-desktop.jpg), [phone](../../cases/products/dsa/v07/current-phone.jpg), [narrow](../../cases/products/dsa/v07/current-narrow.jpg). [Narrow reasoning](../../cases/products/dsa/v07/current-narrow-reasoning.jpg). [Source record](../../cases/products/dsa/v07/source.json) · [change patch](../../cases/products/dsa/v07/change.patch) · [supplied verification](../../cases/products/dsa/v07/verification.json).

## Completed independent actions

| Case | Actions and observed result |
|---|---|
| Course Hub | Last category via direction control and Enter; saved source opened its real System Design chapter; browser Back returned home; search Escape cleared and restored focus; a real full-text DSA result opened its reader; sort Escape returned focus; final compact controls were reopened after the last CSS repair. |
| System Design | Next step; condition change; keyboard workload **1 → 2**; reset; bookmark reload; in-flow next unit; relocated unit/chapter mode controls; drawer theme applied dark, persisted after reload, and returned menu focus on Escape. |
| DSA | Keyboard reasoning disclosure; actual exercise answer and **答對了**; completion reporting **1 answer / 1 independently correct**; exact note and bookmark restored after reload; next unit; chapter/unit switching. |

All six independent command results exited successfully. All recorded browser page-error arrays were empty. The full narrow journeys and focused retakes are preserved in the linked results JSON, including exact viewport geometry and process provenance.

The supplied verification files additionally record normal/offline builds, progress refresh, persisted reordering, export/import and removal merging. Those are author-run checks; the independent actions are listed separately above. The review found **no remaining material correction in these three declared workflows**.
