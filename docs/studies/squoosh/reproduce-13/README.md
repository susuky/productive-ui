# Rebuild Squoosh iteration 13 from upstream

The cumulative [patch](from-upstream.patch) contains 28 changed source files relative to the pinned upstream revision. It includes the previous camera, current-output, recovery and responsive work plus iteration13's active editor persistence and short-screen layout. Original iteration folders remain unchanged.

## Run from a fresh checkout

From the Productive UI repository root:

```sh
pui_source="$PWD"
git clone https://github.com/GoogleChromeLabs/squoosh.git .artifacts/squoosh-13
git -C .artifacts/squoosh-13 checkout --detach e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3
git -C .artifacts/squoosh-13 apply "$pui_source/docs/studies/squoosh/reproduce-13/from-upstream.patch"
cd "$pui_source/.artifacts/squoosh-13"
npm ci --no-audit --no-fund
npm run build
cd "$pui_source"
python3 docs/studies/squoosh/v08/iteration-13/serve.py .artifacts/squoosh-13/build --port 5965
```

Open http://127.0.0.1:5965/. The server supplies the codec isolation headers.

## Actual reconstruction

A new owned Git checkout fetched the pinned commit from the official upstream. The cumulative patch was then applied to a separate clean worktree of that commit and built successfully. Installed candidate dependencies were reused; no package manifest or lockfile changed. [Build output](build.txt) and [verification.json](verification.json) retain the applied source scope, exit results and temporary-checkout cleanup.

The [iteration 13 report](../v08/iteration-13/README.md) retains the actual RGBA and JPEG downloads, saved-setting behavior, enlarged-text operation and decoded pixel results. This reconstruction assigns no product score.

Upstream: [GoogleChromeLabs/Squoosh](https://github.com/GoogleChromeLabs/squoosh), [Apache-2.0 license](../UPSTREAM-LICENSE.txt).
