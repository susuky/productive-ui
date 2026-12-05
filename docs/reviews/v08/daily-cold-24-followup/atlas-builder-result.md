# Training Atlas 25 — cold-review follow-up

**The five changed frontend files are deployed.** The live public app serves the same built assets as the verified candidate. The production backend remains PID 3395932; deployment did not restart it or write application data. The actual Training Atlas repository remains uncommitted and unstaged by this work.

## Actual changes

| Original observation | Implemented result | Evidence |
|---|---|---|
| A1: a ready full backup did not download in two browser profiles | The browser Download action uses the existing streamed native download path. It no longer automatically opens a file-system save picker. | Actual native downloads, fresh-account restore and full-record re-export |
| A2: a fully recorded workout still presented an ambiguous Save action | When all current sets are recorded, the existing primary action reads **完成訓練 / Complete workout** and uses the existing finish handler. Partial work reads **儲存進度 / Save progress**. | Matched 1/1-set captures, actual finish and reload |
| A3: a long phone title required opening settings to read its end | A visible disclosure expands the title in place; short titles retain their compact heading. The control stays 44 px wide under enlarged text. | Ten final viewport/text cases and complete original title |
| A4: the check-in label wrapped awkwardly | The existing compact row uses **飲食 / 體感 / 握力** and shares its width with actual text and grip controls. | Same-input five-width normal/2× captures |
| Starting a timer left an expanded menu over the next set control | Activating the existing activity action closes its menu. | Actual start, set entry, pause, save and finish operations |

The session save implementation and existing planned-set persistence were retained. Set status, original planned targets and current edited values remain separate, observable fields.

## Full native backup

The review account and all 1,321 records come from the independent synthetic fixture and original reviewer-authored input. The production account and production database were not used for this published data.

The unchanged baseline's native file-system picker rejected with **AbortError** in the installed headless Chrome runtime before a download request was made. That exact observation remains recorded.

The revised browser action downloaded the existing ready archive, then created and downloaded a current full archive. A new empty account restored that actual file through the native chooser and confirmation flow. A new full backup from the restored account was downloaded and parsed using the existing format.

- Source: **1,321 records**.
- Restored and re-exported: **1,321 records**.
- Missing or added IDs: **0**.
- Differences in complete record data, including references: **0**.
- IDs, revisions, created/updated timestamps and deleted markers: retained.
- The owner userId changed for all 1,321 records to the new account.
- This fixture contains **0 attachments**.

The complete archives, restore screens and full comparison are under [atlas-backup](https://github.com/susuky/productive-ui/tree/main/evidence/v08/daily-cold-24-followup/atlas-backup). The first parser attempt treated an NDJSON frame as one JSON object; that original failure is retained beside the corrected complete comparison.

## Matched interface measurements

All measurements use the same original multilingual workout title and the same existing account data. Five viewports are 1440×900, 1024×768, 390×844, 320×568 and 390×420.

The first 20-case before/after pass exposed an oversized icon-control width during text enlargement. Its full results remain in **matrix/**. The final ten-case pass is in **matrix-refined/**. It uses a 44 px icon control, persistent hidden control markup for short titles and a compact quick-action row.

| Viewport at 2× text | Original check-in text height | Final text height | Final full-title height |
|---|---:|---:|---:|
| 1440x900 | 41.59 px | 41.59 px | 250 px |
| 1024x768 | 83.19 px | 41.59 px | 349 px |
| 390x844 | 207.97 px | 41.59 px | 408 px |
| 320x568 | 207.97 px | 41.59 px | 466 px |
| 390x420 | 207.97 px | 41.59 px | 408 px |

The complete [matched metric table](https://github.com/susuky/productive-ui/blob/main/evidence/v08/daily-cold-24-followup/atlas-ui/matched-metrics.csv) includes normal text and both title heights. At 320 px with doubled text, the first candidate's expanded title occupied 815 px; the final candidate occupies 466 px with the same complete title.

The final measurement contains **15 complete font observations and 4,065 HTMLElement measurements**, including the HTML root and the state after expanding the title. Original, requested and actual font sizes and numeric line heights are recorded. Font mismatches, numeric-line-height mismatches, native-appearance changes, disconnected elements and newly unmeasured elements are all **zero**. These observations preserve ordinary native controls.

## Actual completion and regression operations

A matching 1/1-set baseline capture shows **儲存訓練**. The new build shows **完成訓練**. Activating it closes the editor, synchronizes and survives reload. The native session keeps all prior fields; only status changes from active to completed and recordedAt receives the actual finish time.

**Eleven distinct scenarios passed across the retained scoped runs:**

- Active and paused linked activity at 320, 390 and 1440 px.
- Activity-write failure followed by a real retry.
- Session-write failure followed by a real retry.
- Completing this workout while an unrelated activity remains unchanged.
- Pending watch completion across reload.
- Three planned sets: edit/save progress/reload, explicitly record one set, finish, then retain one recorded and two planned sets with original targets.

The [attempt ledger](https://github.com/susuky/productive-ui/blob/main/evidence/v08/daily-cold-24-followup/atlas-ui/regression-attempt-ledger.json) preserves all eight starts and original logs. The existing test required updates for the actual Training entry, More menu and completed-set disclosure. The first process started before the local fixture was listening. The menu obstruction became a product fix. The legacy planned-value assertion expected the untouched target in the live editable values; the current implementation saves those edited values while preserving the original plannedSnapshot. The final assertion checks both sets of values and their statuses explicitly. The linked save implementation is unchanged by this patch.

The successful sets are eight phone/failure cases in attempt 6, two unrelated/watch cases in attempt 7, and the final planned-state case in attempt 8. There is no claimed single clean eleven-case invocation. Final build and TypeScript checks exit **0**.

## Delivery and scope

Changed actual source:

- apps/web/src/components/BackupBundles.tsx
- apps/web/src/pages/Training.tsx
- apps/web/src/pages/Training.css
- apps/web/src/components/TodayOverview.tsx
- apps/web/src/components/TodayOverview.css

The frozen candidate is **/tmp/atlas-v08/dist-iteration25-refined-candidate**. Exact before/after source and narrow patches remain in the evidence directories. Existing unrelated working-tree changes are retained.

The [deployment receipt](https://github.com/susuky/productive-ui/blob/main/evidence/v08/daily-cold-24-followup/atlas-deployment/deployment.json) records the unchanged backend process and successful local assets. A plain HTTP client received a public 403 after the local deployment; that original result remains in deployment.log. The [actual Chrome observation](https://github.com/susuky/productive-ui/blob/main/evidence/v08/daily-cold-24-followup/atlas-deployment/public-deployment.json) receives 200 for the live page, entry assets, training script/style, backup/settings script and service worker, matching the frozen candidate.

The original daily review 24 verdict remains **87/100, adoption No, world-class No** for Atlas 24. This implementation assigns no replacement score; the deployed build is ready for a fresh reviewer.
