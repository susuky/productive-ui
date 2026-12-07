# Integration 143 — Kanso140 in the actual application

The five reviewed frontend changes were integrated into the existing Kanso working tree and built there. The resulting frontend was published into the existing container on **2026-12-07 at 03:17:25 UTC**. The backend process, environment and mounts stayed the same.

## What changed

The selected three-pane composition keeps complete long titles while reducing four desktop list rows from 752px to 516px. At 390×480 with actual 200% text, the full-title editor body begins at 315.59375px instead of 622.875px. The existing location switcher exposes the full ancestry; the final menu action remains above the bottom dock. Offline notebook views include descendant notes in the same order as online.

The source patch changes only:

- `public/sw.js`
- `src/App.tsx`
- `src/components/NoteSurface.tsx`
- `src/components/NoteTabs.tsx`
- `src/writing-desk.css`

Exact preimages and the resulting actual source are recorded in [the integration receipt](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-143/actual-source-integration.json). The concurrent actual changes to `src/workspace-modern.css` and `src/components/MarkdownPreview.tsx` were preserved. Both versions and their complete differences are retained with the [source freeze](https://github.com/susuky/productive-ui/tree/main/evidence/v08/kanso-evolution-140/source-freeze).

## Validation and deployment

| Check | Result |
| --- | --- |
| Actual TypeScript check | Exit 0; 1.293 seconds |
| Actual Vite build | Exit 0; 3.459 seconds |
| Main entry | `/assets/index-Dyr5IT-a.js` |
| Stylesheet | `/assets/index-CVS0J8RC.css` |
| Served frontend assets | 762 successful responses, each equal to its built bytes |
| Served service worker | 200; all 16,208 bytes equal to the built file |
| Container and backend | Same container, PID, start time, environment and mounts |
| Existing assets | Retained for clients holding older entries |
| Public entry | 200; existing “Kanso 登入” authentication gateway; no page errors |

The authenticated app was exercised using isolated owned workspaces with this exact build. The public request reaches the existing authentication gateway. Full [deployment evidence](https://github.com/susuky/productive-ui/tree/main/evidence/v08/release-checks/integration-143/deployment) records both surfaces explicitly.

The builder's [complete native-data report](../../kanso-evolution-140/native-data-report.md) includes 10 current document binaries, 17 version binaries, two full PNG attachments and every raw native difference through meaningful online and true-cold offline edits, export and fresh import. The original 16 versions remain present; one real online Save adds the seventeenth.

After integration, the [bounded actual143 replay](../../kanso-evolution-140/actual143-replay.md) tested all five mobile navigation entries at normal and actual doubled text, all 14 menu commands/summaries, newly mounted main/nested editors and the full location menu. Each navigation action changed route and closed the drawer. The 2,650-character main note remained exact after reload. Eight rendered captures and the complete measurements are retained.

A fresh reviewer started from a new rubric and independently created content against this exact build in cold150. That review is recorded separately. The sealed earlier cold135 score remains unchanged.

## Reproduction

`integrate-build.py` and `deploy.py` are the exact one-time integration and publishing scripts. They have already run successfully and are retained as the execution record. Actual application source was not staged or committed; its backend, database and configuration were not changed. The new reviewer uses the [neutral isolated runtime instructions](../../kanso-evolution-140/runtime-setup-neutral.md).
