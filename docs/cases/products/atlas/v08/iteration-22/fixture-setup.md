# Training Atlas 22 — isolated review fixture

Frontend build: `/tmp/atlas-v08/dist-iteration22-release`.

Use a private fixture directory and a free local port. The previous reviewer used 6251. Shared services 3001, 3015, 4310, 5840, 5944, 5954, 5964, 5971 and 5972 must remain unchanged.

Start `scripts/local-server.ts` from `/home/nvidia/ping/training-atlas` with these environment variables:

- `HOST=127.0.0.1`
- `PORT=6251` (or the reviewer's chosen free port)
- `LOCAL_DB=<private fixture directory>/atlas.sqlite`
- `LOCAL_WEB_DIR=/tmp/atlas-v08/dist-iteration22-release`
- `LOCAL_DEV_AUTH_ENABLED=true`
- `DEV_AUTH_SECRET=<reviewer's private value>`
- `CODEX_ENABLED=false`

Command: `node --experimental-transform-types scripts/local-server.ts`.

Create a fresh review account and neutral workout data using `/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-15/fresh-fixture.py`, passing the reviewer's private output directory and `ATLAS_TEST_URL=http://127.0.0.1:6251`. Its private `setup.json` contains account details, date, storage state and active workout ID. Keep that file private. Existing application databases must not be used.

Open the app in a browser. For an independent persistence check, create a browser context with no imported storage and sign in through the account/password form using the same private fixture account.

Review real foreground interactions. Complete any open dialog action before acting on the underlying page; confirm the intended control receives focus and the intended value is present after input and blur. Author the title, notes and set values through the UI. Choose the daily workflows and viewport checks independently.

Keep authored records, native downloads and screenshots in the reviewer's own evidence directory. Stop only the reviewer's own fixture process when done.
