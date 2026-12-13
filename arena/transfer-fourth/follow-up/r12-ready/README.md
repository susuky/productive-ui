# Map controls during startup

The map's import, export, add and full-view controls now start disabled and become available when their event handlers and first render are ready. They can be used before the background map finishes downloading. Existing state-dependent controls retain their own rules.

This follows the [public-site finding](../../publication-repair/review/review.md). The [earlier rapid-selection repair](../r12-correction/README.md), its unchanged source, and the original first submission remain available.

[Corrected source](site/) · [Patch](changes.patch) · [Observed checks](checks.json) · [Detailed report](REPORT.md) · [Replay](replay.cjs)

The repair author reproduced all four first-click failures, then passed all four slow-loading cases and the adjacent map and handoff flows. Fresh independent acceptance of this deployed update is recorded separately when complete.

From the repository root, run:

```sh
node arena/transfer-fourth/follow-up/r12-ready/replay.cjs
```

The script writes a new replay under `replayed/`; preserve the existing observed run or use a separate checkout when replaying. The original source is `../r12-correction/site/`, and the new source is `site/`. Published preview source is copied to `docs/arena/candidates/transfer4-r12-corrected/`.

The subsequent [independent local review](https://github.com/susuky/productive-ui/tree/main/research/publication/joint-release/repairs-independent) covers the ready-state, cancelled-drop and coordinate-overlay fixes with first observations, native outputs and replay scripts. Deployed verification follows this checkpoint.
