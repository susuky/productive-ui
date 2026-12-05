# Kanso 21 — isolated review fixture

Frontend build: `/tmp/kanso-v08/dist-iteration21-isolated-release`.
Source: `/tmp/kanso-v08/daily-cold-21-isolated-source`, based on `/tmp/kanso-v08/daily-cold-20-isolated-source`.

Create a private fixture directory and choose two free local ports. The previous reviewer used 6252 for the app and 6253 for HTML preview. Shared services 3001, 3015, 4310, 5840, 5944, 5954, 5964, 5971 and 5972 must remain unchanged.

Run `/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-13/fixture.mjs` with Node and these environment variables:

- `KANSO_V08_DIST=/tmp/kanso-v08/dist-iteration21-isolated-release`
- `KANSO_V08_DATA=<private fixture directory>/kanso`
- `KANSO_V08_PORT=6252` (or the reviewer's chosen app port)
- `KANSO_V08_PREVIEW=6253` (or the reviewer's chosen preview port)
- `KANSO_V12_CANVAS=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json`

The fixture uses its private data directory and does not require the real application's database. Open `http://127.0.0.1:6252/` and author notes and board content through the UI. For an independent persistence check, open a new browser context with no imported storage.

Review real foreground interactions. Confirm that controls receive the intended action and that the actual editing surface receives text or pointer input. Choose the daily workflows, viewports, exports and native reopen checks independently. For font enlargement checks, measure the current DOM and rebaseline replacement nodes.

Keep authored records, native downloads and screenshots in the reviewer's own evidence directory. Stop only the reviewer's own fixture and preview processes when done.
