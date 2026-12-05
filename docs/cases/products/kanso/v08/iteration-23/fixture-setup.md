# Kanso 23 — isolated fixture
Frontend: `/tmp/kanso-v08/dist-iteration23-candidate-frozen`.
Source: `/tmp/kanso-v08/daily-cold-23-followup-source`.

Choose a new private directory and two unused loopback ports. Run `/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-13/fixture.mjs` with Node and:
- `KANSO_V08_DIST=/tmp/kanso-v08/dist-iteration23-candidate-frozen`
- `KANSO_V08_DATA=<private directory>/kanso`
- `KANSO_V08_PORT=<unused app port>`
- `KANSO_V08_PREVIEW=<unused preview port>`
- `KANSO_V12_CANVAS=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json`

The fixture creates a synthetic workspace. Author records through the visible UI. Preserve native downloads and reopen them through the existing file chooser. Use a fresh browser context for readback. Stop only your own fixture/preview/browser processes and drain output.
