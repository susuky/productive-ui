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

Open http://127.0.0.1:27260 and import the [complete final native workspace](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/film-refinement-383--between-restores-complete-native.json). The [source](silver-room/source/) and the original published [replay materials](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/release-checks/completed-reviews-386/PUBLIC-MATERIAL.md) are retained.

Use a fresh runtime location for a new session. Historical candidate builds and execution logs are not part of these examples.
