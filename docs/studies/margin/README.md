# Margin — from a brief to the next refinement

[Open Margin](https://susuky.github.io/productive-ui/studies/margin/) · [First build](https://susuky.github.io/productive-ui/studies/margin/initial/) · [Original brief](brief.md) · [Independent browser checks](../checks.json)

## First build

A fresh-context agent received the shop's purpose, six original fictional books, and the request to choose the design. The brief specified discovery, category/title/author search, book details, a saved reading list across visits, phone use, and an offline static implementation. It supplied no design mockup, palette, typography, or artwork.

The agent chose a warm editorial shelf with bookish serif typography, forest-green ink, vermilion accents, and six original SVG covers. It also made a darker reading-index composition in its development preview. [Direction study](evidence/initial-directions.html).

The initial build is preserved without post-generation edits. Every asset is local; no font CDN, external image, analytics, or checkout service is involved.

| Evidence | Record |
|---|---|
| Model | GPT-6 Astra Pro, host-declared; fresh inherited context |
| Skill | v0.5 development workflow and references |
| Start / end | 2026-12-04T02:53:18Z / 2026-12-04T03:06:13Z |
| Elapsed generation and validation | 775 seconds |
| Generation budget | No imposed cap |
| Builder browser verification | 14 groups; [raw result](evidence/first-build-checks.json) |
| Browser and tools | Installed Playwright and Google Chrome, temporary local HTTP server |
| Candidate | [Initial source](initial/) |
| Decisions and exercised flows | [Builder notes](evidence/first-build-notes.md) |

The first build checks cover six categories, title/author search, empty results, details, keyboard focus, save/remove/undo, reload and a new page, history navigation, a real throwing storage write followed by retry, phone use, 320 × 568 detail controls, offline reload, and browser errors. Four rendered audits had zero findings.

### Visual acceptance

The primary reviewer inspected the desktop and phone initial states, the editorial shelf, and the book detail. The covers establish product character, the typography and rules organize the content, and the saved-list action stays in the existing header. The independent reviewer separately opened 1440 × 1000, 375 × 812, and 320 × 640 states and accepted the composition and local cover artwork.

| View | Initial state |
|---|---|
| Desktop | [1440 × 1000](evidence/initial-desktop-home.jpg) |
| Phone | [390 × 844](evidence/initial-phone-home.jpg) |
| Desktop detail | [Book detail](evidence/initial-desktop-detail.jpg) |
| Short phone detail | [320 × 568](evidence/initial-phone-short-detail.jpg) |

## Next refinement: return to the same shortlist

A different fresh-context agent received the finished site and this request:

> I like the way this bookshop looks. I often save several books, return later, and look through them before deciding what to read. Make that repeated visit feel easier. Choose a worthwhile improvement and implement it while keeping the shop's character.

[Full refinement brief](refinement-brief.md) · [Decisions and exercised checks](evidence/refinement-notes.md)

The agent found that saved books survived, while the active list and query disappeared after reload. It retained the current view, independent shelf/list searches, and category. Previous / Next now moves through the filtered saved books. These controls replace the existing detail hint, keeping the reading sequence and page composition intact.

### Matched journey

Prepare the same three saved books—The Shape of a Quiet Day, The Last Lightkeeper, and Notes from the Night Train—open the reading list, and search “the”. Read and close the first detail, then begin the measured return journey.

| Viewport | Initial build | Refinement |
|---|---:|---:|
| Desktop, 1440 × 1000 | 8 actions | 4 actions |
| Phone, 390 × 844 | 8 actions | 4 actions |

**Initial:** reload → reading list → type “the” → open Quiet Day → close → open Lightkeeper → close → open Night Train.

**Refined:** reload → open Quiet Day → Next → Next.

Counts include button activations, reloads, and complete typing sequences. Reading, scrolling, and the shared setup are excluded. Both versions finish on the third book with the same saved IDs, content, and selection scope. [Before observations](evidence/before-journey.json) · [After verification](evidence/after-verification.json).

### Finish and engineering

The cover illustrations, palette, type hierarchy, shelf composition, and two-column phone grid are retained. The reviewer inspected the final desktop and phone details at normal size. At 390 × 844, the description, saved state, and review controls fit; the 320 × 568 native dialog scrolls to its controls.

The URL owns active view/query/category/detail; local preferences restore a bare-address revisit. Changing books replaces the detail history entry, so one Back returns to the shortlist. Close or Escape returns focus to the currently reviewed card. Removing and undoing a book rebinds that return target when its card is recreated.

The builder completed 24 checks, including persistence, fresh-page revisit, Back/Forward, empty/single-book states, remove/undo, actual storage-write failure and retry, keyboard, and short-phone use. Six rendered states had zero audit findings and no browser page errors. A separate direct-file offline check passed.

| Evidence | Record |
|---|---|
| Model | GPT-6 Astra Pro, host-declared; fresh context |
| Start / end | 2026-12-04T03:07:32.040508Z / 2026-12-04T03:21:56.795234Z |
| Elapsed generation and validation | 864.755 seconds |
| Alternative control placement | [Footer](evidence/alternative-a-footer-phone.png) / [Header](evidence/alternative-b-header-phone.png) |
| Desktop detail | [Before](evidence/before-desktop-detail.png) / [After](evidence/after-desktop-detail.png) |
| Phone detail | [Before](evidence/before-phone-detail.png) / [After](evidence/after-phone-detail.png) |
| Short phone | [320 × 568 after](evidence/after-phone-short-detail.png) |
| Source | [Refined app](index.html), [JavaScript](app.js), [styles](styles.css) |

## Independent review and focus repairs

A separate reviewer tested both public versions without reading the builder's tests. The original eight shared checks passed for each version. Its repeated-visit trial used four saved books and a query that matched three of them.

| End state, same desktop/phone task | Initial | Refined |
|---|---:|---:|
| Third summary remains open | 8 actions | 4 actions |
| Close the third summary and return to the filtered list | 9 actions | 5 actions |

[Independent action comparison](evidence/revisit-comparison.json) records setup separately. Matched detail views: [desktop initial](evidence/comparison-initial-desktop-details.png) / [refined](evidence/comparison-refined-desktop-details.png), [phone initial](evidence/comparison-initial-phone-details.png) / [refined](evidence/comparison-refined-phone-details.png).

The reviewer also found two keyboard focus defects: Next becoming disabled at the last book sent focus to the page body; activating Undo inside a detail did the same. The [original failing check](evidence/refined-checks-before-repair.json), [observations](evidence/revisit-focus-before-repair.json), and [pre-repair JavaScript](evidence/refinement-before-focus-fix.js) are preserved.

The published app includes a small repair: boundary navigation moves focus to its enabled counterpart, and Undo returns focus to the book's saved-state action. The builder retested both endpoints, keyboard remove/undo, Escape return, and the repeated journey at desktop and phone—12 checks passed. [Repair results](evidence/focus-regression.json). The repair took a separate 129.392 seconds after the original generation period.

Final independent verification passed **8/8 initial checks and 9/9 refined checks**, with 28 rendered audits, zero findings, no application console errors, and no external HTTP requests. [Observed focus after repair](evidence/revisit-focus-after-repair.json). The ninth refined-version check protects the new transitions at 1440 px and 320 px. The same lesson is included in the skill's interaction and frontend-engineering guidance.

## Reproduce

```bash
npm install --ignore-scripts --package-lock=false
npx playwright install chromium
BROWSER_CHANNEL=chromium node scripts/verify-studies.mjs
```

The independent runner uses isolated browser contexts and accessible controls. It covers both published versions and writes [checks.json](../checks.json). Serve `docs/` to try both versions or open either app's `index.html` directly for offline use.

## Input revisions

The initial build and the queue run began before two wording refinements to the core: requiring both small composition alternatives to be rendered before choosing, and explicitly routing new type/color/shared-system work to the corresponding references. The builder already created a rendered alternative. The subsequent refinement began with those clarifications. Independent review then added the focus-transition guidance and the documented repair; the published refined source includes that repair.
