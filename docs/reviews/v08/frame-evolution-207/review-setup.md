# Frame Studio 207 — Cold operator setup

## Ordinary task

I run a small framing studio and need a daily web app. Record the original artwork image, dimensions, frame and glass, quote and due date. Show what is waiting for confirmation, being made or ready to collect. Make original-image inspection convenient on a phone and make quote changes and tracking quick. Keep unfinished work when the network fails or the browser closes. Download the customer quote as a file. Choose the appearance and interaction for me.

Pricing is in NT$: artwork perimeter in metres × 420 for wood or 360 for aluminum; artwork area in square metres × 800 for standard glass or 1600 for low-reflection glass; labor 450 per item; tax included; round the final total to whole dollars.

## Candidate

Repository: `/home/nvidia/ping/productive-ui`

Candidate source: `docs/reviews/v08/frame-evolution-207/candidate/`

This is a static app. Serve the candidate at the product's normal relative path:

```sh
python3 -m http.server 24501 --bind 127.0.0.1 --directory .artifacts/frame-evolution-207/after-root
```

Open `http://127.0.0.1:24501/studies/frame-studio/`.

The task-owned server used for this build has been stopped. Use a free assigned port if another operator starts a server at 24501.

## Native work

Through 資料與設定, remove untouched sample cases to create an empty workspace, then import:

`evidence/v08/frame-evolution-207/inputs/native-workspace-baseline.json`

It contains seven full saved cases and an unfinished portrait intake. The two authored original images are beside it:

- `original-artwork-2048.png`
- `original-portrait-1365.png`

Use the visible controls for importing, editing, saving, stage changes and exporting. The unfinished portrait's missing height can be completed with 61.3 cm. Open the app once online and wait for its offline-ready indicator before closing the whole browser and reopening the same profile offline.

Inspect the actual candidate before reading the builder report.
