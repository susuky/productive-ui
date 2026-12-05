# Neutral fixture setup: Training Atlas 19

Frontend build: `/tmp/atlas-v08/dist-iteration19-final`.
Normal application URL: http://127.0.0.1:3001/

Use a new private directory, a free local port, and a private browser context for test data. Keep the services on 3001, 3015, 4310, 5840, 5944, and 5954 running.

## Start a private fixture

Run from `/home/nvidia/ping/training-atlas`:

```text
node --experimental-transform-types scripts/local-server.ts
```

Pass these values through the process environment:

- HOST=127.0.0.1
- PORT=a free port
- LOCAL_DB=/tmp/NEW_PRIVATE_REVIEW/atlas.sqlite
- LOCAL_WEB_DIR=/tmp/atlas-v08/dist-iteration19-final
- LOCAL_DEV_AUTH_ENABLED=true
- DEV_AUTH_SECRET=a locally generated random test secret
- CODEX_ENABLED=false

Capture stdout and stderr in the private directory. Wait for the root URL to respond, then run the fixture tool with `ATLAS_TEST_URL=http://127.0.0.1:CHOSEN_PORT` in its environment:

```text
/home/nvidia/miniforge3/bin/python /home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-15/fresh-fixture.py /tmp/NEW_PRIVATE_REVIEW/atlas
```

The helper prints a private setup.json path. Its `state` key points to Playwright storage state, `at` supplies the fixed clock, and `baseUrl` supplies the application URL. Keep authentication data private.

## Browser setup

The installed Python at `/home/nvidia/miniforge3/bin/python` provides Playwright. Launch Chromium with `channel="chrome"`, enable downloads and service workers, and install the fixture clock. Use independently authored fictional data.

Viewport conditions: 1440×900, 390×640, 320×568, and 390×420. For enlarged text, snapshot computed font sizes and line heights for all visible elements before setting any values; apply twice those absolute pixel values. Keep normal and enlarged captures separate.

Own the fixture process and browser contexts in one worker. Close all contexts and stop only the owned fixture children when finished.

## Initialize the authored session in the new account

The data files in [fixture-data](fixture-data/) contain fictional content only; they carry no login state.

After the fresh-fixture tool creates the new account, open its active session for the date in fixture-data/authored-session.json. Use the existing session controls to enter the supplied name and the complete training-note.txt. Apply the values and recorded/planned states from authored-session.json through the set inputs and Record buttons. The exercise names identify the rows; use the newly created account's IDs.

The initial exercise values are:

| Exercise | Set | kg | Reps | RPE | State |
| --- | ---: | ---: | ---: | ---: | --- |
| 槓鈴臥推 | 1 | 65 | 8 | 7 | Recorded |
| 槓鈴臥推 | 2 | 65 | 8 | 7 | Recorded |
| 槓鈴臥推 | 3 | 67.5 | 8 | 8 | Recorded |
| 槓鈴臥推 | 4 | 67.5 | 6 | 9 | Recorded |
| 坐姿划船 | 1 | 47.5 | 10 | blank | Recorded |
| 坐姿划船 | 2–4 | 45 | 10 | blank | Planned |
| 啞鈴肩推 | 1–4 | 18 per hand | 10 | blank | Planned |

Use Save and wait for its completion feedback before navigating or reloading. The initial total is five recorded and seven planned sets. This initialization uses a newly generated account and browser storage; no previous reviewer profile is required.
