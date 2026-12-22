# Local server examples

The [public work gallery](https://susuky.github.io/productive-ui/work/) contains browser demonstrations and comparison studies. The applications below can be run locally from the repository root with Python 3; no build or dependency installation is required.

## Folio

```sh
python3 examples/folio/run.py --port 27141 --state /tmp/folio-day.json --empty
```

Open http://127.0.0.1:27141 and import [original day](folio/original-full-day-with-pending.json) or [final day](folio/final-day.json) using the app's native import. The [source](folio/app/) and both native files are retained.

## Silver Room

```sh
python3 examples/silver-room/server.py --bind 127.0.0.1 --port 27260 --source examples/silver-room/source --data /tmp/silver-room-runtime
```

Open http://127.0.0.1:27260 and choose **工作室資料 → 還原工作室備份**. Import the [starter workspace](silver-room/starter-workspace.json): one order with two rolls, a NT$500 total, and a counter note attached to the first roll. Advance the color roll, then export the workspace to keep your changes. To open a new workspace already filled with that example, append `--seed examples/silver-room/starter-workspace.json` to the command above.

Use a fresh runtime location for a new session. Historical candidate builds and execution logs are not part of these examples.
