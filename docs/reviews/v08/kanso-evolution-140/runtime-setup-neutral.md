# Kanso — isolated runtime setup

## Paths

| Purpose | Path |
| --- | --- |
| Connector project cwd | `.` → `/home/nvidia/ping/productive-ui` |
| Shared application/backend source | `/home/nvidia/ping/kanso` |
| Exact frontend build | `/home/nvidia/ping/productive-ui/.artifacts/release-integration-143/dist-integrated-actual` |
| Existing neutral launcher | `/home/nvidia/ping/productive-ui/.artifacts/kanso-cold-135-launcher.mjs` |
| Existing Python with Playwright | `/home/nvidia/ping/markword/.venv/bin/python` |
| Existing Chromium executable | `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome` |

The backend imports resolve against its existing shared node_modules. Runtime startup uses the supplied built frontend directly. Give each runtime its own data directory, persistent browser profile and coordinator-assigned free port pair.

## Main command

Run through WebCodex ll1 with cwd `.`. Replace the two placeholders with the owned directory and assigned main port:

```text
node .artifacts/kanso-cold-135-launcher.mjs /home/nvidia/ping/productive-ui/.artifacts/release-integration-143/dist-integrated-actual /home/nvidia/ping/productive-ui/.artifacts/<owned-task>/runtime <assigned-main-port>
```

An exact argv array is convenient when starting a child process:

```python
runtime = subprocess.Popen(
    [
        "node",
        ".artifacts/kanso-cold-135-launcher.mjs",
        "/home/nvidia/ping/productive-ui/.artifacts/release-integration-143/dist-integrated-actual",
        owned_data_dir,
        str(main_port),
    ],
    cwd="/home/nvidia/ping/productive-ui",
    stdout=owned_runtime_log,
    stderr=subprocess.STDOUT,
)
```

The launcher supplies:

```javascript
process.env.KANSO_DIST_DIR = path.resolve(process.argv[2]);
const { startKanso } = await import("/home/nvidia/ping/kanso/server/index.mjs");
await startKanso({
  host: "127.0.0.1",
  port: Number(process.argv[4]),
  previewPort: Number(process.argv[4]) + 1,
  dataDir: path.resolve(process.argv[3]),
  seed: false,
});
```

Wait for `KANSO_READY` or for the assigned main port to accept a connection. Open `http://127.0.0.1:<assigned-main-port>/`.

## Data, ports and WebSocket isolation

The explicit `dataDir`, `port` and `previewPort` options take precedence over inherited `DATA_DIR`, `PORT` and `PREVIEW_PORT`. The WebSocketServer uses the main HTTP server's upgrade handler, so HTTP and WebSocket traffic share the assigned main port. The preview service uses main port + 1. `KANSO_DIST_DIR` is set only within this launcher process.

Use an owned absolute data directory and a separate owned browser profile. Shared application source, its live data/config and existing shared services remain under their current owners. Shared 19544 stays running. Reuse existing dependencies and browser binaries, with root filesystem usage below 80%.

## Browser and driver

If using the installed Python Playwright environment, invoke the full venv executable path. A persistent context can use the existing Chromium executable and an owned profile:

```python
context = playwright.chromium.launch_persistent_context(
    owned_profile_dir,
    executable_path="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
    headless=True,
    accept_downloads=True,
    args=["--no-sandbox"],
)
```

For a managed interactive driver, set timeout_seconds=7200 and tty=true explicitly. Continue through its returned process_id; observe queued/running connector calls through their existing job_id. Existing drivers can own the runtime child process, which avoids consuming another managed-process slot.

## Shutdown

Close the entire owned browser context, terminate and wait for the owned runtime child, then close its log. Confirm both assigned ports and owned PIDs are gone. Remove only the owned runtime/profile directories after retaining required outputs. End the managed driver with EOF and drain its output to completed/exit_code with has_more=false.
