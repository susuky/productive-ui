# Kanso — the active page gets the room

Kanso now starts with one navigation pane and a readable working page. The green identity, field boundaries and direct editing model stay intact.

## Brief and decision

The reading-database task needs a clear title, the current view, visible records and a reliable way to edit a record and return to it. The baseline desktop has two adjacent navigation panes using about 495px. The new default collapses the secondary note list, while preserving the existing control for opening it and all previously saved layout preferences.

The database title and 15px record text establish a clearer reading hierarchy. Labels accompany Filter, Sort and Fields on desktop. The phone view keeps its current view, record/table switch, tools and New in one toolbar. Occasional database settings open from that existing row.

The first menu implementation exposed two real short-window problems during the maintained workflow test: a long view name could cover the presentation switch, and a long tools menu could sit underneath the bottom dock. The final version contains long labels, measures the available space above the dock, and keeps nested view choices inside the scrollable tools panel.

The wider desktop page uses slightly more vertical space for its title (editor starts at 148px instead of 116px). It gains 279px of usable width for records and fields. The original secondary list can be reopened when browsing across many notes.

## Observed result

| Measurement | Before | After |
| --- | ---: | ---: |
| Desktop editor width | 943.98px | 1223px |
| Phone editor top | 152px | 116px |
| Phone editor height | 634px | 670px |
| Desktop audit findings | 7 | 0 |

The matched view still contains the original two records: “Attention Is All You Need” and “主動提取的練習”. No sample rows were added to make the composition appear fuller.

## Behavior verification

The maintained mobile-record workflow exercises 390×844, 320×740 and 390×430 using 20 synthetic rows. It edits a record beyond the first screen, changes status and date, verifies backend persistence, retains keyboard focus through a short-window resize, checks 44px actions and the one-row completion footer, returns with the same scroll position, opens the full page and returns, changes table/record presentation and scrolls to other fields. It also checks failed preference storage.

The source also includes a new short-window tools check that measures the menu above the dock, reaches the last view type, adds a board and reloads it. The final nested-view-menu CSS change passed build. A subsequent complete replay passed all three phone sizes and the added short-menu branch, including reaching the last view choice, adding a board and retaining it after reload. See verification/final-menu-replay.txt. Results and actual short-editor screenshots are in `verification/`.

From the isolated Kanso current directory:

```sh
npm run build
KANSO_DIST_DIR=/home/nvidia/ping/productive-ui/.artifacts/product-refinements-v07/kanso/current/dist \
KANSO_REVIEW_OUTPUT=/home/nvidia/ping/productive-ui/.artifacts/product-refinements-v07/kanso/verification \
node tests/database-mobile-record-workflow.browser.mjs
```

The test creates its own temporary data directory and closes only its own test server.

## Fixture and reference mechanism

Copy `serve.mjs` into the isolated Kanso parent directory beside `baseline/` and `current/`. The saved commands start both versions using the original `server/seed.mjs` fixtures in separate `data-baseline` and `data-current` directories. The matched route is `/?note=reading-database`.

The reference mechanism considered was [Notion’s view, filter and sort controls](https://www.notion.com/help/views-filters-and-sorts): organize occasional view configuration beside the current data view. Kanso retains its own navigation, green palette, field editing and record-return behavior.

## Matched evidence

The screenshots render the actual application, with the same original synthetic case data, route, browser clock, locale and viewport before and after. No screenshot was reconstructed or edited. The capture clock is 2026-12-04T12:00:00Z; locale is zh-TW and timezone is Asia/Taipei.

| View key | Viewport | Before | After |
| --- | --- | --- | --- |
| desktop | 1440 × 1000 | before-desktop.png | after-desktop.png |
| phone | 390 × 844 | before-phone.png | after-phone.png |
| narrow | 320 × 568 | before-narrow.png | after-narrow.png |

`comparison.json` contains the explicit-selector workspace measurements, full interface audit findings and browser errors. The three final views have zero reported interface findings and zero page errors. The target threshold used for the audit is 24px and the minimum text threshold is 12px. The workspace geometry and sampled hit tests are retained as measurements, without converting them into a design score.

`candidate-a-desktop.png` and `candidate-a-phone.png` preserve the first implemented candidate. Final captures include the later refinements and regressions described here.

## Source and replay

`source.json` records the original repository revision, preexisting working-tree changes, and exact changed-file list. `change.patch` is a normal unified source patch from the captured baseline to this refinement. Apply it to a separate copy of that baseline. Existing production repositories, databases and services were left running.

The current isolated source is `/home/nvidia/ping/productive-ui/.artifacts/product-refinements-v07/kanso/current`; the matched baseline is its `baseline` sibling. `services.json` records the exact working directory, command arguments, environment and loopback URL for both previews. The six existing previews remain available for independent review.

To reconstruct sources in a fresh directory:

1. Export the revision in `source.json` from the original repository with `git archive REVISION`, and extract it into a new `baseline` directory.
2. For Kanso, apply `baseline-working-tree.patch` to that baseline and copy the contents of `baseline-extra-source/` into it. These files preserve the user’s existing development work at the start of this study.
3. Copy `baseline` to a sibling `current`, and apply `change.patch` inside `current` using `patch -p1 -i /absolute/path/to/change.patch`.
4. Install the repository’s locked dependencies in each isolated source tree. Build using the commands below. Keep all database and export paths inside the new isolated directory.
5. Launch both commands in `services.json`, substituting the new isolated paths. Use the same listed ports for the supplied capture script. Seed the original synthetic data as described above.

From the Productive UI repository, capture the already-running matched previews with:

```sh
node scripts/verify-product-refinements.mjs kanso
```

The command writes only the new `v07` evidence. The earlier product case screenshots, patches and evaluation files remain separate.

Additional matched screenshots: `before-record-phone.png` / `after-record-phone.png`, and `before-record-narrow.png` / `after-record-narrow.png`.

## Independent-review refinement

The primary create button now keeps its accent background and readable text through hover and keyboard focus. Independent review also completed the430px-tall Tools→Add view journey, selected the last menu item and verified reload. [Final menu replay](verification/final-menu-replay.txt).
