# Final handoff

Task: e4b72405c91e4fafb0e35a2b17414983
Repository: /home/nvidia/ping/kanso
Evidence: /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-2
Source evidence: /home/nvidia/ping/kanso/artifacts/kanso-v08/iteration-2

## Services left running for review

| Port | Purpose | Persistent process |
| --- | --- | --- |
| 4310 | Final live Docker service | Docker Compose |
| 5201 | Final dist, original 16-note cold fixture on 4330 | 57ffd58a74be4bd5b66e31a8c4375ee5 |
| 5202 | Final dist, shared 14-note fixture on 4328 | d3ff8e747aab49be89dc481dfc3c7d07 |
| 5200 | Source preview, proxy 4330 | 6e4cfca491824434bee2fbb6a2eca487 |
| 4330 | Original cold-review build/data | 7d870b9540344e43b57c4f1d082af674 |
| 4328 | Original matched baseline/data | f4a3cbf354dc45cfb1da18d72845abb6 |
| 5199 | Earlier production preview, shared 4328 fixture | 89c52b0f917b4139b00488b5bb05099e |

No build or replay job remains pending. All final build/replay/deployment processes exited 0. The existing previews remain available for comparison. The source preview configuration uses polling and ignores non-source artifact/data directories to avoid watcher exhaustion.

## Reproduction

From the Kanso repository:

- npm run build
- node tests/active-workspace.browser.mjs
- node tests/knowledge-desk.browser.mjs
- node artifacts/kanso-v08/iteration-2/measure-active.mjs
- node artifacts/kanso-v08/iteration-2/graph-replay.mjs

Read each saved script's endpoint configuration before replaying against different fixtures. UI mutation tests use isolated temporary data. Live inspection was read-only.

## Final source and deployment

Scoped delta: implementation.patch
File manifest: changed-files.json
Build: build-final.log
Deployment: deployment.json, docker-build.log, docker-deploy.log
Final main asset: /assets/index-t1BSGaMf.js

The actual App.tsx retains concurrent onReorderShortcut work; the scoped delta excludes that unrelated hunk. No staged changes, commit or push was made by this iteration.

Next: root's new independent cold review and final comparison.
