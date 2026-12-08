# Independent product review — candidate 300

Read this file first. Before opening a product, write and seal your own rubric in your separately owned review directory. Keep the implementation report, patch, source commentary, earlier reviews and earlier scores closed until your verdict is sealed.

## Frozen products

Project root: `/home/nvidia/ping/productive-ui`.

| Product | Static document root | Route |
| --- | --- | --- |
| Stillwork | `docs/reviews/v08/ordinary-refinement-300/source/276/docs` | `/demo/?scene=inbox&mode=after` |
| Borrowed Workshop | `docs/reviews/v08/ordinary-refinement-300/source/276/docs` | `/studies/borrowed-workshop/candidate-v2/` |
| Morrow Press | `docs/reviews/v08/ordinary-refinement-300/source/277/docs` | `/studies/morrow-press/` |
| MANRI | `docs/reviews/v08/ordinary-refinement-300/source/277/docs` | `/studies/plain-brief-photography/#studio` |
| Frame Studio | `docs/reviews/v08/ordinary-refinement-300/source/277/docs` | `/studies/frame-studio/` |
| Yebian Bookshop | `docs/reviews/v08/ordinary-refinement-300/source/277/docs` | `/studies/plain-brief-bookshop/refinement-18/` |

Serve these two roots on separately assigned, reviewer-owned loopback ports. The source trees are frozen and read-only. No build is needed.

## Complete native starting inputs

Import these files through each product's normal transfer interface into fresh browser storage. The files retain their original records, names, contact information, notes, original media, pending drafts, settings and available history.

Directory: `docs/reviews/v08/ordinary-refinement-300/reviewer-inputs/`

| Product | Native input |
| --- | --- |
| Stillwork | `stillwork-workspace.json` |
| Borrowed Workshop | `borrowed-all.json` |
| Morrow Press | `morrow-workspace.json` |
| MANRI | `manri-tracking.json` |
| Frame Studio | `frame-all.json` |
| Yebian Bookshop | `bookshop-all.json` |

Use the full inputs. Keep original media and full text throughout your work. Create genuine new work through the product UI while retaining the supplied work.

## Review conditions

Judge first-glance aesthetics, daily usefulness, coherent workflows, complete data and media, keyboard and touch operation, and customer handoff files. State a candid score, a daily-use decision and a world-class decision for each product under your own sealed rubric. There is no requested score.

Observe ordinary operations, relevant corrections and history, an existing pending draft, original-media access and actual customer output. Include a narrow 320 × 568 CSS viewport and true text-only 200% with DPR 1. Preserve the CSS viewport and browser zoom; record the method and actual viewport, DPR and visual scale. Retain original full screenshots and every first failure.

After normal use, close the whole owned Chrome process and stop the owned servers. Reopen the same storage with offline configured before the first navigation. Record actual `navigator.onLine` and a unique same-page `cache: "no-store"` fetch with the Service Worker bypassed. Preserve the first complete observation, including a raw `true` online value if observed.

Download a native workspace file. Import that actual file into another fresh browser profile, complete a genuinely new record with its full practical details and relevant media, and export through the product. Restore the final actual export into fresh storage and observe the result.

## Native file collection

Use an individually spawned installed Chrome:

```text
/usr/bin/google-chrome --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --no-first-run --no-default-browser-check --remote-debugging-port=<owned-port> --user-data-dir=<owned-profile> about:blank
```

Capture stderr and process exit from spawn. Connect through `/json/version` and `chromium.connectOverCDP`, using the default context. Set browser-level `Browser.setDownloadBehavior` to `allow`, an absolute reviewer-owned directory and `eventsEnabled: true`. Use a unique directory per action. Retain native download-begin and progress events through `completed.filePath`, then read the real file at that path. Close through `Browser.close` and wait for the owned process to exit.

Runtime paths:

- Node: `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node`
- Python: `/home/nvidia/ping/markword/.venv/bin/python`

Keep your own durable task, controller, ports, profiles and evidence. Resume the same durable process after tool pauses and inspect unknown outcomes before continuing. Close and drain all owned resources before handoff. Keep frozen sources and formal Atlas/Kanso repositories read-only.
