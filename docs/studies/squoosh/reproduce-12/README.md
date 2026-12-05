# Rebuild Squoosh iteration 12 from upstream

The cumulative [patch](from-upstream.patch) contains 26 changed source files relative to the pinned upstream revision. It includes the previous camera, current-output, recovery and responsive work plus iteration 12's input-aware transparent-image default. Original iteration folders remain unchanged.

## Run from a fresh checkout

From the Productive UI repository root:

```sh
pui_source="$PWD"
git clone https://github.com/GoogleChromeLabs/squoosh.git .artifacts/squoosh-12
git -C .artifacts/squoosh-12 checkout --detach e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3
git -C .artifacts/squoosh-12 apply "$pui_source/docs/studies/squoosh/reproduce-12/from-upstream.patch"
cd "$pui_source/.artifacts/squoosh-12"
npm ci --no-audit --no-fund
npm run build
cd "$pui_source"
python3 docs/studies/squoosh/v08/iteration-12/serve.py .artifacts/squoosh-12/build --port 5955
```

Open http://127.0.0.1:5955/. The server supplies the codec isolation headers.

## Actual reconstruction

A new owned Git checkout fetched the pinned commit from the official upstream. The cumulative patch was then applied to a separate clean worktree of that commit and built successfully. Installed candidate dependencies were reused; no package manifest or lockfile changed. [Build output](build.txt) and [verification.json](verification.json) retain the applied source scope, exit results and temporary-checkout cleanup.

The [iteration 12 report](../v08/iteration-12/README.md) retains the actual RGBA and JPEG downloads, saved-setting behavior, enlarged-text operation and decoded pixel results. This reconstruction assigns no product score.

Upstream: [GoogleChromeLabs/Squoosh](https://github.com/GoogleChromeLabs/squoosh), [Apache-2.0 license](../UPSTREAM-LICENSE.txt).
