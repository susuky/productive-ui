# Kanso evolution 165 — runtime setup

## Paths

- Repository: `/home/nvidia/ping/productive-ui`
- Frozen frontend build: `/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-165/dist-final`
- Frozen source overlay: `/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-165/source`
- Existing runtime launcher: `/home/nvidia/ping/productive-ui/.artifacts/kanso-cold-135-launcher.mjs`
- Runtime implementation imported by that launcher: `/home/nvidia/ping/kanso/server/index.mjs`
- Chrome: `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`
- Python with Playwright: `/home/nvidia/ping/markword/.venv/bin/python`

The launcher accepts a frontend build path, an isolated runtime-data directory and a port, in that order. It starts the existing actual runtime with seeded/demo content disabled. Use a new reviewer-owned data directory and a reviewer-owned port.

```bash
node .artifacts/kanso-cold-135-launcher.mjs \
  /home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-165/dist-final \
  /absolute/path/to/reviewer-owned-runtime \
  PORT
```

Run from `/home/nvidia/ping/productive-ui`. Open `http://127.0.0.1:PORT/` with a new Chrome profile. A loopback origin supports the application's service worker.

The frozen build includes its asset dependencies and generated service worker. `build-manifest.json` lists every build file and the generated shell asset paths. The source overlay uses existing read-only dependency links; rebuilding does not require a full repository or dependency copy.

## Original workload inputs

The immutable source inputs remain at:

- `evidence/v08/kanso-cold-159/fixtures.json`
- `evidence/v08/kanso-cold-159/15-title-before-retry.json`
- `evidence/v08/kanso-cold-159/54-cold-draft-after-export.json`

Owned copies of the complete native fixtures are available at:

- `evidence/v08/kanso-evolution-165/original-native/cold-offline-native.zip`
- `evidence/v08/kanso-evolution-165/original-native/online-native.zip`
- `evidence/v08/kanso-evolution-165/original-native/online-restored-native.zip`
- `evidence/v08/kanso-evolution-165/original-native/cold-restored-native.zip`
- `evidence/v08/kanso-evolution-165/original-native/room-layout.png`
- `evidence/v08/kanso-evolution-165/original-native/noticeboard.jpg`

The complete original workload has four saved notes, four notebook records, nine version records, thirteen document/version binary payloads and two media files. Import a native ZIP through Settings → Import files.

The separate unfinished capture input is:

```text
Thursday volunteer reminder

Ask whether the alternate can arrive at 17:45. Bring the spare pencils and check the east stop timetable before opening.
Leave a printed copy of the checklist at the entrance.
```

Notebook IDs in that original archive:

| Notebook | ID |
| --- | --- |
| Riverside Library | `56386514-a199-457b-a0d0-3a93f572c8f2` |
| Working papers | `36db0cd2-02a4-4f3c-aadd-52516ba0e224` |
| Personal inbox | `42e091aa-f130-4fb3-abc6-c5bf92ae5c3b` |
| Inbox | `inbox` |

## Browser setup example

```python
context = playwright.chromium.launch_persistent_context(
    "/absolute/path/to/reviewer-owned-profile",
    executable_path="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
    headless=True,
    accept_downloads=True,
    viewport={"width": 1440, "height": 960},
    args=["--no-sandbox", "--disable-dev-shm-usage"],
)
page = context.pages[0]
```

A true cold/offline start uses a previously downloaded workspace, closes the entire Chrome instance, stops the isolated runtime, creates a new whole Chrome on the same profile, confirms `about:blank`, sets offline before navigation, then opens the app origin.

## Scope and cleanup

Use the reviewer's own profile, runtime data, evidence paths and ports. Actual Kanso source/backend/database/configuration are read-only for this setup. Preserve root service 19544. At handoff, implementation-owned ports 24348–24351 are closed.
