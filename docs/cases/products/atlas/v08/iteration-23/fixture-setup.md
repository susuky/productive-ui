# Training Atlas 23 — isolated review fixture

Frontend build: `/tmp/atlas-v08/dist-iteration23-release`.
Source: `/tmp/atlas-v08/daily-cold-22-isolated-source`.

Choose a new private directory and an unused loopback port. The builder used 6451 and has stopped it. Start `scripts/local-server.ts` from `/home/nvidia/ping/training-atlas` with:

- `HOST=127.0.0.1`
- `PORT=<chosen unused port>`
- `LOCAL_DB=<absolute private directory>/atlas.sqlite`
- `LOCAL_WEB_DIR=/tmp/atlas-v08/dist-iteration23-release`
- `LOCAL_DEV_AUTH_ENABLED=true`
- `DEV_AUTH_SECRET=<private fixture value>`
- `CODEX_ENABLED=false`

Command: `node --experimental-transform-types scripts/local-server.ts`.

With this private server running, execute `/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-15/fresh-fixture.py` using `/home/nvidia/miniforge3/bin/python`, pass a new absolute private account-output directory, and set `ATLAS_TEST_URL=http://127.0.0.1:<chosen port>`. The helper reads this server's environment to locate its private database and matching development-auth secret, creates synthetic workout data, and writes private setup.json. Keep credentials and storage-state files in the private subtree.

Open the build and author new work through visible controls. For persistence, create a new browser context and sign in through the account/password form. Use the same private setup credential as the server. Confirm actual focus, visible values and blur after text entry. Wait for foreground dialogs and transitions to finish before acting underneath them.

Use the reviewer's own fixture, data, outputs and judgment. Existing databases and shared services remain untouched. Stop the reviewer's own browser and fixture processes and drain their runner output at completion.
