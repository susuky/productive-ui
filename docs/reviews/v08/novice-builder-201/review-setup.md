# Independent operator setup

## Ordinary task

I run a small framing studio and need a daily web app. Record the original artwork image, dimensions, frame and glass, quote and due date. Show what is waiting for confirmation, being made or ready to collect. Make original-image inspection convenient on a phone and make quote changes and tracking quick. Keep unfinished work when the network fails or the browser closes. Download the customer quote as a file. Choose the appearance and interaction for me.

Pricing is in NT$: artwork perimeter in metres × 420 for wood or 360 for aluminum; artwork area in square metres × 800 for standard glass or 1600 for low-reflection glass; labor 450 per item; tax included; round the final total to whole dollars.

## Run

Working directory: `/home/nvidia/ping/productive-ui`

```sh
python3 docs/reviews/v08/novice-builder-201/serve.py
```

Open **http://127.0.0.1:24440/studies/frame-studio/**. The helper defaults to port 24440 and accepts `--port 24441`, `--port 24442` or `--port 24443`. Keep the same URL for returning work. Ctrl-C closes this task's server.

The application is static and needs no install or build. The first online visit installs its local cache. The header indicates when offline reopening is ready. A fresh browser starts with six fictional jobs.

For a populated authored workspace, import `docs/reviews/v08/novice-builder-201/downloads/studio-workspace.json` through **資料與設定 → 匯入案件檔案 → 匯入並合併**. It includes a long Chinese/mixed-script work with an original landscape image and a separate unfinished portrait intake. The original inputs and images are in the same downloads directory.

Inspect the app directly before reading the builder report.
