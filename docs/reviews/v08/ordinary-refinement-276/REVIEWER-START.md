# Ordinary refinement 276 — reviewer start

## Products and source

Frozen source: `/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-refinement-276/source/docs`

- Stillwork: `demo/index.html`
- Borrowed: `studies/borrowed-workshop/candidate-v2/index.html`

The source includes the local styles, scripts, service workers, fixture and font dependencies used by these two apps. Source freeze: 2026-12-08 10:17:34 UTC.

## Run

From `/home/nvidia/ping/productive-ui`, serve the complete isolated directory:

```bash
python3 -m http.server 25580 --bind 127.0.0.1 --directory docs/reviews/v08/ordinary-refinement-276/source/docs
```

Open:

- Stillwork: `http://127.0.0.1:25580/demo/?scene=inbox&mode=after`
- Borrowed: `http://127.0.0.1:25580/studies/borrowed-workshop/candidate-v2/`

Use a private browser profile for this review. Import the chosen complete native file through the app's existing Transfer or 資料 menu.

## Native inputs

All paths below are under `/home/nvidia/ping/productive-ui/evidence/v08/ordinary-refinement-276/inputs/`.

| Dataset | Stillwork | Borrowed |
| --- | --- | --- |
| Original 271 inputs | `271-stillwork-workspace.json` | `271-borrowed-all.json` |
| Earlier complete 267 data | `267-stillwork-final.json` | `267-borrowed-final.json` |
| Later 271 native sessions | `271-stillwork-restored-next-edit.json` | `271-borrowed-keyboard-final.json` |

Stillwork files contain the complete conversations, reply drafts, documents and original images. Borrowed files contain the complete tools, loans, reservations, unfinished forms and histories.

The isolated source files are read-only. The apps store working data in the browser. No service is left running by this task.
