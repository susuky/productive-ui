# Kanso 22 — isolated review fixture

Frontend build: `/tmp/kanso-v08/dist-iteration22-isolated-release`.
Source: `/tmp/kanso-v08/daily-cold-22-isolated-source`, copied from the frozen Kanso 21 `daily-cold-21-isolated-source`.

Choose a new private directory and two unused loopback ports. The builder used 6452 and 6453 and has stopped them. Run `/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-13/fixture.mjs` with Node and:

- `KANSO_V08_DIST=/tmp/kanso-v08/dist-iteration22-isolated-release`
- `KANSO_V08_DATA=<absolute private directory>/kanso`
- `KANSO_V08_PORT=<chosen app port>`
- `KANSO_V08_PREVIEW=<chosen HTML preview port>`
- `KANSO_V12_CANVAS=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json`

The fixture stores its synthetic workspace in the private data directory. Open its app port and author notes and native board content through the visible UI. Use a new browser context with no imported state for readback. Preserve actual native downloads and reopen them through the existing visible file chooser.

Confirm true canvas pointer/keyboard actions and the native downloaded object records. For text enlargement, measure every current HTMLElement including HTML root and rebaseline any replaced nodes; preserve nonnumeric normal line heights.

Use the reviewer's own fixture, data, outputs and judgment. Existing application databases and shared services remain untouched. Stop only the reviewer's own fixture, preview and browser processes and drain runner output at completion.
