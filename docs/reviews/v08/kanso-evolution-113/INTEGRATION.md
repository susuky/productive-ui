# Kanso113 — actual integration and publication

**The five frontend changes are integrated into the real Kanso source and published to its existing service.** Deployment completed at 2026-12-06T21:45:48.798834Z.

## Actual source and served build

The actual source matched all five retained preimages before integration. The integration preserved concurrent tabs.forward/back navigation changes. TypeScript and production build both exit0. The served application entry and all12 referenced assets match the integrated build.

| Check | Observed result |
| --- | --- |
| Actual frontend files | App.tsx, knowledge-desk.css, styles.css, FileAttachment.tsx, BlockEditor.tsx |
| Main entry | `/assets/index-BhvbLEsZ.js` |
| Main stylesheet | `/assets/index-yPF884eX.css` |
| Existing upstream service | HTTP200; all12 entry assets match built bytes |
| Public URL | [kanso.learning-shelf.workers.dev](https://kanso.learning-shelf.workers.dev/) |
| Public browser observation | HTTP200 Kanso login gateway; application scripts are behind that gateway |
| Existing container/process/start time | Unchanged |
| Environment and mounts | Unchanged |
| Backend restart, database write, actual-source staging/commit | None |

- [Exact source integration](../../../../evidence/v08/kanso-evolution-113/actual-source-integration.json)
- [Actual frontend patch](root-actual-source.patch)
- [Build checks](../../../../evidence/v08/kanso-evolution-113/actual-checks.json)
- [Integration and build script](root-integrate-build.py)
- [Publication receipt](../../../../evidence/v08/kanso-evolution-113/deployment/deployment.json)
- [Public browser observation](../../../../evidence/v08/kanso-evolution-113/deployment/public-browser.json)
- [Deployment script](root-deploy.py)
- [Public source/preimage mapping](../../../../evidence/v08/kanso-evolution-113/public-source-map.json)

## Operated before and after

The [frozen implementation report](report.md) retains every original input and failure. Immediate title fill and real keyboard entry retain the complete title and all22 paragraphs. Selecting a child opens the ancestor context. Mobile tag keyboard access changes from nine Tabs to two; metadata keeps its complete usable width. Prompt contrast changes from3.1658:1 to4.5919:1.

The stricter offline run closes both the whole browser and the runtime before offline first navigation. It reproduced a real CSV download failure; the first failed response and cached exact bytes remain preserved. The final implementation uses the existing resolved attachment URL and a native Blob download. The PNG8040bytes and CSV116bytes retain their exact names and complete bytes online, offline and after a fresh native import.

Four complete notes retain IDs, order, hierarchy, positions, tags, three notebooks, two links and seven aliases. Eight original versions plus two native edits remain available. Full strings, native Undo/Redo and all attachments survive save, reload, a fresh blank workspace and the closed-browser/runtime offline restart.

The eight final viewport/text cells retain normal and true2× observations. Source and screenshots are published with the complete raw comparisons in [results.json](../../../../evidence/v08/kanso-evolution-113/results.json); the exact source replay is in [replay.md](replay.md).

The independent [cold106 judgment](../kanso-cold-106/phase1.md) remains93/100 on integrated105. The subsequent independent review of integrated113 receives its own authored workload and original rubric.
