# Training Atlas 24 — isolated fixture
Frontend: `/tmp/atlas-v08/dist-iteration24-candidate-final`.
Backend source: `/tmp/atlas-v08/daily-cold-23-followup-baseline`.

Choose a new private directory and an unused loopback port. From the backend source directory, run `node --experimental-transform-types scripts/local-server.ts` with:
- `HOST=127.0.0.1`
- `PORT=<unused port>`
- `LOCAL_DB=<private directory>/atlas.sqlite`
- `LOCAL_WEB_DIR=/tmp/atlas-v08/dist-iteration24-candidate-final`
- `LOCAL_DEV_AUTH_ENABLED=true`
- `DEV_AUTH_SECRET=<private fixture value>`
- `CODEX_ENABLED=false`

Run `/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-15/fresh-fixture.py` with `/home/nvidia/miniforge3/bin/python`, passing a new private account-output directory and setting `ATLAS_TEST_URL=http://127.0.0.1:<port>`. It creates synthetic records and private setup.json. Sign in through the visible account/password form. Use a new browser context for readback. Keep credentials and browser state private. Stop only your own fixture/browser processes and drain output.
