# Rebuild Squoosh iteration 11 from upstream

The cumulative [patch](from-upstream.patch) contains the current 26 changed source files relative to the original pinned Squoosh revision. It includes prior Fit, camera, current-output and recovery changes plus iteration 11's six CSS refinements. The original iteration folders and their separate patches stay unchanged.

## Run from a fresh Productive UI checkout

From the Productive UI repository root:

    pui_source="$PWD"
    git clone https://github.com/GoogleChromeLabs/squoosh.git .artifacts/squoosh-11
    git -C .artifacts/squoosh-11 checkout --detach e8d35e0fb66eb16eff6fe8fc773eabcbb7128de3
    git -C .artifacts/squoosh-11 apply "$pui_source/docs/studies/squoosh/reproduce-11/from-upstream.patch"
    cd "$pui_source/.artifacts/squoosh-11"
    npm ci --no-audit --no-fund
    npm run build
    cd "$pui_source"
    python3 docs/studies/squoosh/v08/iteration-11/serve.py .artifacts/squoosh-11/build --port 5945

Open http://127.0.0.1:5945/. The server supplies the isolation headers needed by the codecs.

## Actual verification

A separate clean worktree of the pinned upstream revision accepted the cumulative patch and built successfully on 2026-12-05. This replay reused the candidate's installed dependencies. The patch changes no package manifest or lockfile. [Build output](build.txt) and [verification](verification.json) record the exact source scope and successful cleanup.

The [iteration 11 report](../v08/iteration-11/README.md) retains the actual compression, text enlargement, control reachability, view continuity and downloads. This reproduction package does not change that frozen candidate or assign it a new review score.

Upstream: [GoogleChromeLabs/Squoosh](https://github.com/GoogleChromeLabs/squoosh), [Apache-2.0 license](../UPSTREAM-LICENSE.txt).
