# Replay Training Atlas 404

All paths below are inside `/home/nvidia/ping/productive-ui`. Candidate396 and the formal application repositories are read-only.

## Source and build

`candidate/` contains 10 complete changed/new source files. `source.patch` uses paths relative to the Training Atlas source root. The build script overlays these files while reading every other source file from candidate396. It creates a new frontend build and links shared public assets to the existing 396 distribution.

From the Productive UI project directory, using the existing Node installation:

```bash
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node --experimental-transform-types docs/reviews/v08/actual-refinement-404/build.mjs
```

The output is `.artifacts/actual-refinement-404/atlas-dist`. The build script and source changes are complete local deliverables; no installation is required. Run the build only in an implementation workspace, before freezing a candidate for review.

The TypeScript overlay check uses the same unmodified base and the changed files:

```bash
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node docs/reviews/v08/actual-refinement-404/check-types.mjs
```

## Launch

Reserve a free frontend port and the following backend port. Supply an empty state directory under the reviewer's own scope. For example, substitute the assigned port and own state path in this command:

```bash
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.15.0/bin/node /home/nvidia/ping/markword/.venv/bin/python .artifacts/actual-refinement-396/after/review-tools/launch-atlas.py --dist /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-404/atlas-dist --state /home/nvidia/ping/productive-ui/.artifacts/REVIEWER/runtime-main --backend-root /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-396/after/atlas-source --port ASSIGNED_PORT
```

For the reference, use the same launcher and base with `--dist .artifacts/actual-refinement-396/after/atlas-dist`, a different state directory, and different assigned ports.

Read the new state's accessCode in memory. Enter a chosen local account name and that accessCode at the sign-in form. The launcher is a local review environment; no external account is involved.

## Browser

Reuse:

- Playwright: `/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs`
- Chromium: `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`
- Xvfb and xdotool for actual headed browser controls and native file dialogs.

Use a unique display and separate persistent browser profiles per account/origin. Do not copy profiles. Native backup export opens the normal file-save dialog. Select the destination through that dialog and retain the entire .atlas file.

Import `.artifacts/atlas-cold-393/native/final-recipient-b.atlas` through Data and settings → Restore from complete backup → Choose complete backup. Confirm the complete native import and wait for records, original media, and unfinished drafts to finish.

## Evidence

The implementation's complete command stream, first failures, screenshots, native exports, and observations are under `evidence/v08/actual-refinement-404/`. A new independent reviewer should use their own scope and avoid the author's observations until their verdict is sealed.

The original 401 product review and Phase2 assessment remain sealed, unchanged. This implementation was performed after reading that product diagnosis.
