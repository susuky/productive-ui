# Phase 2 reproduction

## Frozen inputs and sources

- Installed package used: `.artifacts/ordinary-cold-250/installed-package/`; archived exact copy: `evidence/v08/ordinary-cold-250/phase2/frozen-installed-package/`.
- Origin metadata: `evidence/v08/ordinary-cold-250/phase2/installed-package-origin.json`.
- Final app: `.artifacts/ordinary-cold-250/phase2/app/`; archived copy: `evidence/v08/ordinary-cold-250/phase2/final-source/`.
- Initial app before phone correction: `phase2/first-working-source/`; source before text correction: `phase2/before-text-correction/`.
- Ordinary brief and full data: `phase2/ordinary-brief.txt`, `phase2/ordinary-inputs.json`.
- Original scripts/results/captures: `phase2/runners/`, `phase2/runs/`, `phase2/captures/`.
- Original persistent profile: `.artifacts/ordinary-cold-250/phase2/profile/`.
- Official comparator source archive: `phase2/official-sources/`; manifest includes source URLs, retrieval time, paths and initial failed-path discovery.
- No hashes or fingerprint mechanism were added.

All paths are relative to `/home/nvidia/ping/productive-ui`, except paths beginning `phase2/`, which are relative to `evidence/v08/ordinary-cold-250/`.

## Runtime

Node `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node` (v24.15.0); Python `/home/nvidia/ping/markword/.venv/bin/python` (3.12.12); repository shared Playwright 1.65.2 and axe-core 4.14.1; Chromium `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome` (159.0.8154.6). No dependency install was performed.

Private origin `http://127.0.0.1:25106/`; worker control `http://127.0.0.1:25109/`. Original worker file and all native runner scripts are archived. The origin remains fixed within each profile; profiles start empty for a fresh replay.

## Fresh replay of the final product

The replay worker uses a new timestamped directory and persistent profile under `.artifacts/ordinary-cold-250/phase2/replays/`. It serves the archived final app, uses the archived frozen Skill, and writes new evidence in the new replay directory. It does not reuse or overwrite the sealed original captures/results.

From the project root:

```bash
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node evidence/v08/ordinary-cold-250/phase2/replay-worker.mjs
```

After that worker prints its ready record, run in another task process:

```bash
/home/nvidia/ping/markword/.venv/bin/python evidence/v08/ordinary-cold-250/phase2/replay-saved-runners.py
```

The client replays original native runners 009, 010, 011, 013, 014 and 018 sequentially against the final app: entry, two complete registrations, phone correction, cancellation/capacity, storage-failure recovery and final audits/reopen. It closes its worker after completion. A replay therefore tests the final app; historical first failures remain in the original run archive and their prior source snapshots.

To inspect a historical source, pass that archived source directory as the replay worker's first argument. Historical scripts are individual files and can be submitted as `{label,script}` to the private control endpoint. The original worker closes on `{action:"close"}`.

Replay helper syntax was checked. The archived original runners are the ones actually executed during this review; the new replay wrapper was not used to award a second set of product-quality results.

## Package-native audit commands actually used

```bash
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node .artifacts/ordinary-cold-250/installed-package/scripts/audit-page.mjs http://127.0.0.1:25106/ --viewport 390x844 --ready '#roster' --axe --out evidence/v08/ordinary-cold-250/phase2/audit-default-final.json
```

The active-state run additionally used `--after-click '#new-registration'`. The watcher ran throughout editing with `--watch .artifacts/ordinary-cold-250/phase2/app`, `--axe`, `--ready '#roster'`, `--viewport 390x844` and an owned output path. Stateful populated audits used the same frozen auditInterface and repository AxeBuilder in the persistent profile.

Text enlargement used both `{factor:2,includeRoot:true}` and `{factor:2,includeRoot:false}` through the frozen helper. Native input/submit occurred before observation; DOM replacement after save was recorded before a fresh snapshot. The review used text enlargement, not browser zoom.

## Completion

Original server/browser/watcher cleanup and port observations are recorded in `phase2/cleanup.json`. Phase 1 remains separately sealed in its original files.
