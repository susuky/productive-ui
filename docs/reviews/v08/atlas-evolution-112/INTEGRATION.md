# Training Atlas112 — actual integration and publication

**The seven frontend changes are integrated into the real Training Atlas source and deployed at [app.training-atlas.workers.dev](https://app.training-atlas.workers.dev/).** Publication completed at 2026-12-06T21:01:13.829238Z; the public browser observation followed at21:01:17.576582Z.

## Actual source and build

All seven actual source files matched the builder's retained preimages before integration. The built candidate uses the current real project plus these changes. The source record preserves each exact before/after file and the resulting patch.

| Check | Result |
| --- | --- |
| TypeScript check | Exit0,20.944seconds |
| Production build | Exit0,8.664seconds |
| Actual source paths changed | Seven frontend files |
| Build resource reuse | One shared media directory; three small public files copied |
| Published entry | `/assets/index-Bmekhbj8.js` |
| Published main stylesheet | `/assets/index-C9tYlMdl.css` |
| Public document and entry assets | HTTP200; exact built bytes |
| Public browser errors | None |
| Public development-auth flag | False |
| Existing unauthenticated sync endpoint | HTTP401 |

- [Exact source integration](../../../../evidence/v08/atlas-evolution-112/actual-source-integration.json)
- [Actual source patch](root-actual-source.patch)
- [Build/check record](../../../../evidence/v08/atlas-evolution-112/actual-checks.json)
- [Integration and build script](root-integrate-build.py)
- [Publication receipt](../../../../evidence/v08/atlas-evolution-112/deployment/deployment.json)
- [Public browser observation](../../../../evidence/v08/atlas-evolution-112/deployment/public-browser.json)
- [Deployment script](root-deploy.py)

The publication record confirms the same backend process, service, environment and configuration. It records no backend restart, database write, source staging or source commit in the actual Training Atlas repository. Previous frontend assets remain available to existing clients.

## Product behavior and native evidence

The [builder's full matched replay](README.md) records all four original Atlas107 findings:

- A note edited during an interrupted Save can be recovered from the existing durable input queue. Both immediate-reload attempts restore the complete edit. Native Undo/Redo and the normal completed-save/reload path retain the full note.
- Set headings increase from12px/19.2px to14px/21px.
- The home strength section shows actually recorded exercises, their latest and previous estimates, and direct analysis links.
- Creating a template for the first time uses the creation action; saved plans retain version wording.

The complete original20 records retain their IDs, relative order and48 native relationships. The authored edit and new template produce22 records and52 relationships. Fresh native import/re-export preserves their complete payloads and timestamps, with the destination-owner remapping recorded explicitly. Both long notes and ten sets survive a completely closed browser and runtime followed by offline first navigation.

Twenty-four targeted desktop/phone/text-size observations retain normal and true2x measurements. The native SELECT's normal line-height measurement remains unknown in the raw record. Original harness occlusions and the bounded menu-closed follow-up remain available.

The original [Atlas107 review](../atlas-cold-107/phase1.md) remains frozen at88.5/100. Its score belongs to integrated104. A fresh independent review of integrated112 begins from this published build and a new authored dataset.
