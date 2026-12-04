# Reproduce iteration 4

All browser checks create or use synthetic data. The focused and active-workspace tests start their own temporary servers and remove their temporary data after closing.

## Build and regression

```bash
cd /home/nvidia/ping/kanso
npx tsc --noEmit
npx vite build --outDir /tmp/kanso-v08/dist-iteration4

KANSO_DIST_DIR=/tmp/kanso-v08/dist-iteration4 KANSO_EVIDENCE_DIR=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-4/controls node tests/note-toolbar.browser.mjs

KANSO_DIST_DIR=/tmp/kanso-v08/dist-iteration4 KANSO_EVIDENCE_DIR=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-4/flows node tests/active-workspace.browser.mjs
```

## Matched fixture and captures

The fixture uses /tmp/kanso-v08/iteration4-controls-data and ports 4350/4351. It creates the same original synthetic note if absent. Capture performs UI navigation and reads the note; it does not edit the fixture note.

Start the fixture in one terminal:

```bash
cd /home/nvidia/ping/kanso
KANSO_DIST_DIR=/tmp/kanso-v08/dist-iteration3 node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-4/fixture.mjs
```

Capture the baseline in a second terminal:

```bash
node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-4/capture.mjs before
```

Stop the fixture with Ctrl+C, then start the final build:

```bash
cd /home/nvidia/ping/kanso
KANSO_DIST_DIR=/tmp/kanso-v08/dist-iteration4 node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-4/fixture.mjs
```

Capture and audit sequentially so live device presence remains a single-device state:

```bash
node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-4/capture.mjs after
node /home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-4/audit.mjs
```

Stop the owned fixture when finished. The delivered final and baseline screenshots and JSON observations are retained in this directory.

## Deployment that was performed

```bash
cd /home/nvidia/ping/kanso
docker compose build kanso
docker compose up -d --no-deps kanso
```

Production verification and unchanged mount information are recorded in production-result.json. source.patch is scoped to the exact captured baseline under baseline/, which already contained prior and concurrent work.
