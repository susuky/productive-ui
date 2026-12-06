# Training Atlas — UI review operations

## Application and environment

Training Atlas is a personal workout and nutrition application. Use a new synthetic account and a fresh browser context. Create records through the application UI.

The supplied application materials are:

- Frozen browser assets: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-33/dist-frozen`.
- Backend runtime source: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-33/backend-candidate`.
- Launcher example: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-33/start-candidate-restore.py`.
- Synthetic content: `/home/nvidia/ping/productive-ui/evidence/v08/atlas-refinement-33/verified-authored-inputs.json`.

Make your own launcher and runtime directory. Set `LOCAL_DB` to a new SQLite file in that directory, `LOCAL_WEB_DIR` to the frozen browser directory above, and `PORT` to your assigned free port. Use `HOST=127.0.0.1`, `LOCAL_DEV_AUTH_ENABLED=true`, a private `DEV_AUTH_SECRET`, and `CODEX_ENABLED=false`. Run `node --experimental-transform-types scripts/local-server.ts` from the supplied backend source. Keep the login secret in the private runtime directory.

The builder's instances are stopped and ports 19210 and 19211 are released. Create your own database, credentials and account. Production services and the original frozen frontend are outside this review environment.

## Login and navigation

Open your instance URL, enter a new synthetic account name in `帳號` and your instance's development login secret in `密碼`, then choose `登入`.

The main routes are `/#/`, `/#/train`, `/#/nutrition` and `/#/settings/data`. The navigation provides those entries directly. Record first observations from the UI before opening builder reports or source patches.

## Everyday workflows

Use the same content across desktop and phone captures.

1. Enter with an empty account and choose how to begin. Start a workout and create a named session.
2. Add the custom dumbbell exercise from the supplied content. Record three sets: 17.5 kg × 8, 17.5 kg × 8, and 15 kg × 10. Add the full multilingual session note, save and reopen the session.
3. Create a private food representing the supplied lunch: one serving, 580 kcal, 27 g protein, 78 g carbohydrate and 18 g fat. Save it as a consumed lunch meal and return to the day's diary.
4. Inspect a session with very little working content and use its save action.
5. Open a recorded set's row actions, confirm its deletion, and use the available recovery action. Save, synchronize, close the browser context, sign in through a fresh context and reopen the same session.
6. Use `資料與設定` → `匯入與備份` → `完整備份` → `建立備份` and the resulting `下載` action when collecting native data evidence. Wait for the requested backup to finish.

## Viewports and text

Inspect 1440×1000 desktop and 390×844 phone. Also operate the relevant controls with true 2× text at 390×500, including native form controls and their numeric line heights. Preserve native appearance. The existing Productive UI text-enlargement utility can be used for this.

Capture actual screenshots, full authored values, action results and fresh-login observations. Preserve failed probes with their original inputs and outcomes. Keep review observations in your own evidence/report paths.
